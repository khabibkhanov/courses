---
n: 63
slug: async-sync
title: "Async sinxronizatsiya: Mutex, mpsc, oneshot, broadcast va watch"
summary: "Async kodda umumiy holat va xabar almashish: std va tokio Mutex qachon qaysi biri, MutexGuard await orqali ushlanganda nega Send xatosi chiqadi, bounded mpsc va backpressure, oneshot bilan so'rov-javob, broadcast va watch farqi, actor uslubi."
duration: 55
sources:
  - id: tokio-docs
    note: "tokio::sync moduli hujjatlari: Mutex (Which kind of mutex should you use?), mpsc, oneshot, broadcast (Lagged), watch (Ref va deadlock ogohlantirishi)"
  - id: tokio-tutorial
    note: "Shared state va Channels bo'limlari: Arc<Mutex<..>>, holding a MutexGuard across an .await, message passing va oneshot bilan javob qaytarish"
  - id: rust-std
    note: "std::sync::Mutex va MutexGuard (Send emas), std::sync::mpsc: 51 va 52-darslar bilan taqqoslash"
quiz:
  - q: "Tokio hujjatiga ko'ra async kodda umumiy ma'lumot (oddiy `HashMap`, hisoblagich) uchun qaysi Mutex odatda afzal?"
    options:
      - "Doim `tokio::sync::Mutex`: async kodda std Mutex ishlatish taqiqlangan"
      - "`std::sync::Mutex`, agar qulf `.await` orqali ushlanmasa"
      - "Mutex shart emas: async task'lar orasida data race bo'lishi mumkin emas"
      - "`RwLock`: u har qanday yuklamada ikkala Mutex'dan ham tezroq ishlaydi"
    answer: 1
    explain: "Hujjat to'g'ridan-to'g'ri aytadi: oddiy std Mutex'ni (yoki parking_lot) async kodda ishlatish mumkin va ko'pincha afzal, chunki u arzonroq. Tokio Mutex'ning ustunligi guard'ni `.await` orqali ushlab turish imkoni, lekin u qimmatroq. Asosiy ishlatilishi: baza ulanishi kabi IO resursiga ketma-ket kirish. Multi-thread runtime'da task'lar parallel ishlaydi, shuning uchun Mutex kerak."
  - q: "Nima uchun `let g = std_mutex.lock().unwrap(); sleep(..).await; *g += 1;` ni `tokio::spawn` ichida yozish kompilyatsiya bo'lmaydi?"
    options:
      - "`MutexGuard` Send emas, shuning uchun uni ushlagan future ham Send bo'lmaydi"
      - "`std_mutex.lock()` async emas, uni `.await` bilan aralashtirib bo'lmaydi"
      - "std Mutex bitta task'ga tegishli, spawn qilingan task uni ko'ra olmaydi"
      - "Qulf ushlab turilganda `sleep(..).await` chaqirish sintaktik taqiqlangan"
    answer: 0
    explain: "std MutexGuard'ni boshqa thread'dan qo'yib yuborish mumkin emas (qulf egasi thread bilan bog'liq), shuning uchun guard Send emas. Multi-thread runtime task'ni await'dan keyin boshqa thread'ga ko'chirishi mumkin, demak await orqali yashaydigan guard future'ni !Send qiladi. Yechim: guard'ni await'dan oldin drop qilish (qisqa blok) yoki tokio Mutex."
  - q: "`mpsc::channel(2)` yaratildi. Uchta qiymat ketma-ket `tx.send(x).await` bilan yuboriladi, qabul qiluvchi hali ishga tushmagan. Nima bo'ladi?"
    options:
      - "Uchinchi `send` bufer to'lgani uchun task ichida panic qiladi"
      - "Uchinchi `send` kutmasdan darhol `Err(Full)` qiymatini qaytaradi"
      - "Uchinchi qiymat jimgina tashlab yuboriladi va `Ok` qaytadi"
      - "Uchinchi `send` joy bo'shaguncha kutib turadi (backpressure ishlaydi)"
    answer: 3
    explain: "Bounded kanal to'lganda `send().await` chaqiruvchi task'ni to'xtatib qo'yadi: ishlab chiqaruvchi sekinlashadi (backpressure). `try_send` kutmaydi, `TrySendError::Full(qiymat)` qaytaradi. Bu kanalning sig'imi ishlab chiqaruvchi tezligini iste'molchi tezligiga moslaydi. Unbounded kanalda esa bunday to'xtatish yo'q."
  - q: "`broadcast::channel(2)` da sekin qabul qiluvchi ikkitadan ko'p xabar orqada qoldi. Uning keyingi `recv().await`i nima qaytaradi?"
    options:
      - "`Err(RecvError::Lagged(n))`, keyin o'qishni davom ettirsa bo'ladi"
      - "`Err(RecvError::Closed)`: orqada qolgan qabul qiluvchi uchun kanal yopiladi"
      - "Hech qanday xato emas: yuboruvchi sekin qabul qiluvchini kutib turgan bo'ladi"
      - "Eng birinchi xabar: hammasi xotirada saqlanib, tartib bilan qaytariladi"
    answer: 0
    explain: "broadcast ichki halqa bufer ishlatadi: to'lganda eng eski qiymat ustiga yoziladi, yuboruvchi hech qachon kutmaydi. Sekin qabul qiluvchi Lagged(n) xatosini oladi va xohlasa davom ettiradi. Closed faqat hamma Sender drop bo'lganda keladi."
  - q: "Tizimda konfiguratsiya (namuna olish davri) vaqti-vaqti bilan yangilanadi va har bir task faqat eng oxirgi qiymatga qiziqadi. Qaysi kanal mos?"
    options:
      - "`mpsc`: har bir yangilanish navbatda turadi va tartib bilan olinadi"
      - "`oneshot`: har yangilanishda har bir task uchun yangi kanal ochiladi"
      - "`watch`: faqat oxirgi qiymat saqlanadi, `changed()` bilan kuzatiladi"
      - "`Semaphore`: yangi qiymat ruxsatnomalar soni sifatida uzatiladi"
    answer: 2
    explain: "watch kanali bitta qiymat saqlaydi: yangi send eskisini almashtiradi, qabul qiluvchilar oxirgi qiymatni oladi va oraliq qiymatlarni ko'rmaydi. Bu konfiguratsiya va holat uchun to'g'ri. mpsc/broadcast'da har xabar muhim bo'lganda ishlatiladi."
  - q: "Quyidagi yondashuvlardan qaysi biri \"umumiy holatni task'ga berish, boshqalar unga xabar yuboradi\" (actor) uslubiga mos va nega tokio hujjati uni tavsiya qiladi?"
    options:
      - "Har task `Arc<Mutex<Baza>>` oladi: qulf uzoq ushlansa ham tezroq ishlaydi"
      - "Bitta task egalik qiladi, mpsc'dan buyruq oladi: qulf kerak bo'lmaydi"
      - "Global `static mut` o'zgaruvchi: task'lar unga to'g'ridan-to'g'ri yozadi"
      - "Har so'rovga holatning yangi nusxasi: o'zgarishlar o'zi birlashib qoladi"
    answer: 1
    explain: "Hujjat IO resursiga umumiy kirish kerak bo'lganda, resursni boshqaradigan task yaratib, u bilan xabar almashishni tavsiya qiladi. Task ma'lumotga yagona egasi bo'lgani uchun qulf kerak emas, buyruqlar tartib bilan bajariladi, `oneshot` esa so'rovchiga javob qaytaradi. Kamchilik: har amal kanal orqali o'tadi, kichik ishlar uchun Mutex yengilroq."
task:
  title: "MutexGuard await orqali ushlanmoqda: Send xatosini tuzating"
  prompt: |
    Servis har mashina uchun jurnalga ikki yozuv qo'shadi: "yuborilmoqda" va "yuborildi". Orada tashqi servisga so'rov (`yuborish(...).await`) bor. Jurnal `Arc<std::sync::Mutex<Vec<String>>>`.

    **Bu topshiriqda starter kompilyatsiya bo'lmaydi** (`future cannot be sent between threads safely`): qulf guard'i `.await` orqali ushlanyapti. Xatoni o'qing va tuzating: jurnal turini o'zgartirmasdan (`std::sync::Mutex` qolsin), guard'ni `await`dan oldin qo'yib yuboring. Natija: `6 ta yozuv` va har mashina uchun ikki qator chiqsin.
  lang: rust
  starter: |
    use std::sync::{Arc, Mutex};
    use std::time::Duration;
    use tokio::task::JoinSet;

    /// Ma'lumotni tashqi servisga yuborishni taqlid qiladi.
    async fn yuborish(_mashina: u32) {
        tokio::time::sleep(Duration::from_millis(10)).await;
    }

    #[tokio::main]
    async fn main() {
        let jurnal = Arc::new(Mutex::new(Vec::<String>::new()));

        let mut set = JoinSet::new();
        for id in 1..=3 {
            let jurnal = Arc::clone(&jurnal);
            set.spawn(async move {
                let mut yozuvlar = jurnal.lock().unwrap();
                yozuvlar.push(format!("mashina {id}: yuborilmoqda"));
                yuborish(id).await;
                yozuvlar.push(format!("mashina {id}: yuborildi"));
            });
        }
        while set.join_next().await.is_some() {}

        let mut yozuvlar = jurnal.lock().unwrap().clone();
        yozuvlar.sort();
        println!("{} ta yozuv", yozuvlar.len());
        for yozuv in &yozuvlar {
            println!("{yozuv}");
        }
    }
  solution: |
    use std::sync::{Arc, Mutex};
    use std::time::Duration;
    use tokio::task::JoinSet;

    /// Ma'lumotni tashqi servisga yuborishni taqlid qiladi.
    async fn yuborish(_mashina: u32) {
        tokio::time::sleep(Duration::from_millis(10)).await;
    }

    #[tokio::main]
    async fn main() {
        let jurnal = Arc::new(Mutex::new(Vec::<String>::new()));

        let mut set = JoinSet::new();
        for id in 1..=3 {
            let jurnal = Arc::clone(&jurnal);
            set.spawn(async move {
                // Qulf faqat yozish davomida ushlanadi va await'dan oldin qo'yib yuboriladi
                jurnal
                    .lock()
                    .unwrap()
                    .push(format!("mashina {id}: yuborilmoqda"));
                yuborish(id).await;
                jurnal
                    .lock()
                    .unwrap()
                    .push(format!("mashina {id}: yuborildi"));
            });
        }
        while set.join_next().await.is_some() {}

        let mut yozuvlar = jurnal.lock().unwrap().clone();
        yozuvlar.sort();
        println!("{} ta yozuv", yozuvlar.len());
        for yozuv in &yozuvlar {
            println!("{yozuv}");
        }
        assert_eq!(yozuvlar.len(), 6);
    }
  solutionNotes: |
    - Xato matnidagi `has type MutexGuard<'_, Vec<String>> which is not Send` va `await occurs here, with yozuvlar maybe used later` qatorlari aybdorni ko'rsatadi: `yozuvlar` guard'i `.await` dan keyin ham ishlatiladi.
    - Yechim: `jurnal.lock().unwrap().push(...)` yozuvi bitta ifoda, guard vaqtinchalik qiymat va ifoda oxirida drop bo'ladi. `.await` ga qadar qulf yo'q.
    - `await`dan keyin qulfni yana olamiz. Ikki yozuv orasida boshqa task yozishi mumkin: bu yerda tartib muhim emas (oxirida `sort`). Agar ikkala yozuv bo'linmas bo'lishi kerak bo'lsa, `tokio::sync::Mutex` kerak bo'lardi, lekin uni uzoq ushlab turish boshqa task'larni to'sadi.
    - `std::sync::Mutex` qisqa kritik bo'limlar uchun to'g'ri tanlov (tokio hujjati ham shuni aytadi); tokio Mutex'ni IO resursiga ketma-ket kirish uchun saqlang.
  checklist:
    - "Kod kompilyatsiya bo'ladi: guard `.await` orqali ushlanmaydi"
    - "Jurnal turi `Arc<std::sync::Mutex<Vec<String>>>` bo'lib qolgan"
    - "Chiqish `6 ta yozuv` va har mashina uchun ikki qator"
    - "Qulf faqat `push` davomida ushlanadi"
---

## Muammo

Async servisda task'lar ko'pincha umumiy holatga tayanadi: yoqilg'i hisobi, ulangan qurilmalar ro'yxati, kesh, konfiguratsiya. Thread'lar uchun 51-52 darslarda `Arc<Mutex<T>>` va kanallarni ko'rdik. Async kod bu vositalarni davom ettiradi, lekin uchta yangi savol chiqadi.

Birinchisi: oddiy `std::sync::Mutex` async kodda yaramaydimi, `tokio::sync::Mutex` kerakmi? Ko'pchilik "async kodda har doim tokio Mutex" deb o'ylaydi, hujjat esa aksini aytadi. Ikkinchisi: nega bir xil `lock().unwrap()` ba'zan `future cannot be sent between threads safely` xatosini beradi? Uchinchisi: task'lar orasida xabar almashishda sig'imi cheklanmagan kanal xotirani to'ldirib yuboradi, ya'ni backpressure kerak.

Node.js'da bu savollarning ko'pi yo'q: bitta thread, umumiy o'zgaruvchi xavfsiz, lekin ikkita `await` orasida holat o'zgargan bo'lishi mumkin va bu mantiqiy poyga (race condition) manbai. Rust'da ikkala muammo ham bor: haqiqiy thread'lar (data race) va await orasidagi mantiq. Bu dars vositalar to'plamini va ular qaysi muammoga mosligini beradi.

## Asosiy g'oya

### Qaysi Mutex

Tokio hujjati "Which kind of mutex should you use?" bo'limida aytadi: async kodda oddiy std `Mutex`ni ishlatish mumkin va ko'pincha afzal. Tokio Mutex'ning yagona ustunligi: guard'ni `.await` orqali ushlab turish mumkin. Bu uni qimmatroq qiladi, shuning uchun imkoni bo'lsa std Mutex tanlanadi. Tokio Mutex'ning asosiy ishlatilishi: IO resursiga (masalan baza ulanishiga) ketma-ket kirishni ta'minlash. Agar mutex ortida shunchaki ma'lumot bo'lsa, std yoki `parking_lot` mos.

Tokio Mutex yana bir xususiyatga ega: FIFO. `lock()` chaqirish tartibi qulfni olish tartibini belgilaydi.

| Holat | Tanlov |
|---|---|
| Qisqa kritik bo'lim, ichida `.await` yo'q | `std::sync::Mutex` |
| Qulfni `.await` orqali ushlash kerak (tashqi chaqiruv shu vaqt davomida bo'linmas) | `tokio::sync::Mutex` |
| IO resursiga umumiy kirish | Resursni boshqaradigan task + mpsc (actor), yoki tokio Mutex |
| O'qish ko'p, yozish kam | `RwLock` (std yoki tokio, yuqoridagi qoida bo'yicha) |
| Oddiy hisoblagich/bayroq | `AtomicU64` kabi atomic (53-dars) |

## Misol: Guard await orqali: Send xatosi

Quyidagi kod kompilyatsiya bo'lmaydi: std Mutex guard'i `sleep(...).await` orqali yashaydi.

```rust
use std::sync::{Arc, Mutex};
use std::time::Duration;

#[tokio::main]
async fn main() {
    let sanoq = Arc::new(Mutex::new(0u32));
    let sanoq2 = Arc::clone(&sanoq);

    let handle = tokio::spawn(async move {
        let mut qulf = sanoq2.lock().unwrap();
        *qulf += 1;
        tokio::time::sleep(Duration::from_millis(10)).await;
        *qulf += 1;
    });

    handle.await.unwrap();
    println!("sanoq: {}", sanoq.lock().unwrap());
}
```

```text
error: future cannot be sent between threads safely
   --> src/main.rs:9:18
    |
  9 |       let handle = tokio::spawn(async move {
    |  __________________^
 10 | |         let mut qulf = sanoq2.lock().unwrap();
 11 | |         *qulf += 1;
 12 | |         tokio::time::sleep(Duration::from_millis(10)).await;
 13 | |         *qulf += 1;
 14 | |     });
    | |______^ future created by async block is not `Send`
    |
    = help: within `{async block@src/main.rs:9:31: 9:41}`, the trait `Send` is not implemented for `std::sync::MutexGuard<'_, u32>`
note: future is not `Send` as this value is used across an await
   --> src/main.rs:12:55
    |
 10 |         let mut qulf = sanoq2.lock().unwrap();
    |             -------- has type `std::sync::MutexGuard<'_, u32>` which is not `Send`
 11 |         *qulf += 1;
 12 |         tokio::time::sleep(Duration::from_millis(10)).await;
    |                                                       ^^^^^ await occurs here, with `mut qulf` maybe used later
note: required by a bound in `tokio::spawn`
   --> /root/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/tokio-1.54.1/src/task/spawn.rs:176:21
    |
174 |     pub fn spawn<F>(future: F) -> JoinHandle<F::Output>
175 |     where
176 |         F: Future + Send + 'static,
    |                     ^^^^ required by this bound in `spawn`
```

Xabarni 60-darsdagi usul bilan o'qiymiz: aybdor tip `std::sync::MutexGuard<'_, u32>` va u `has type ... which is not Send`. Qaysi await'da: `await occurs here, with mut qulf maybe used later`. Sabab: std guard'ni boshqa thread'dan qo'yib yuborish mumkin emas (qulf yaratgan thread bilan bog'liq), multi-thread runtime esa task'ni await'dan keyin boshqa thread'da davom ettirishi mumkin. Tokio hujjati yana bir ogohlantirish beradi: kompilyator std Mutex'ni `!Send` bo'lishi mumkin bo'lmagan joyda (masalan current_thread + `LocalSet`) await orqali ushlashga yo'l qo'yadi, lekin bunday kod deyarli har doim deadlock beradi.

Yechim: guard'ni await'dan oldin qo'yib yuborish. Bitta ifodada `jurnal.lock().unwrap().push(...)` guard vaqtinchalik qiymat va ifoda oxirida drop bo'ladi.

```rust run
use std::sync::{Arc, Mutex};
use std::time::Duration;
use tokio::task::JoinSet;

async fn yuborish(_mashina: u32) {
    tokio::time::sleep(Duration::from_millis(10)).await;
}

#[tokio::main]
async fn main() {
    let jurnal = Arc::new(Mutex::new(Vec::<String>::new()));

    let mut set = JoinSet::new();
    for id in 1..=3 {
        let jurnal = Arc::clone(&jurnal);
        set.spawn(async move {
            jurnal
                .lock()
                .unwrap()
                .push(format!("mashina {id}: 1) yuborilmoqda"));
            // Qulf bu qatorda allaqachon qo'yib yuborilgan: guard vaqtinchalik qiymat edi
            yuborish(id).await;
            jurnal
                .lock()
                .unwrap()
                .push(format!("mashina {id}: 2) yuborildi"));
        });
    }
    while set.join_next().await.is_some() {}

    let mut yozuvlar = jurnal.lock().unwrap().clone();
    yozuvlar.sort();
    for yozuv in &yozuvlar {
        println!("{yozuv}");
    }
}
```

```text
mashina 1: 1) yuborilmoqda
mashina 1: 2) yuborildi
mashina 2: 1) yuborilmoqda
mashina 2: 2) yuborildi
mashina 3: 1) yuborilmoqda
mashina 3: 2) yuborildi
```

Bu yerda ikki `push` orasida boshqa task yozishi mumkin: bu bizga mos. Agar ikkala amal bo'linmas bo'lishi kerak bo'lsa (masalan, tekshirib keyin o'zgartirish, orada tashqi chaqiruv), qulf await orqali ushlanishi kerak, ya'ni tokio Mutex:

```rust run
use std::sync::Arc;
use std::time::Duration;
use tokio::sync::Mutex;
use tokio::task::JoinSet;

struct Hisob {
    balans: i64,
}

impl Hisob {
    /// Tashqi tizimdan limitni tekshirish (tarmoq so'rovini taqlid qiladi)
    async fn limitni_tekshir(&self) -> i64 {
        tokio::time::sleep(Duration::from_millis(5)).await;
        1000
    }
}

#[tokio::main]
async fn main() {
    let hisob = Arc::new(Mutex::new(Hisob { balans: 100 }));

    let mut set = JoinSet::new();
    for _ in 0..5 {
        let hisob = Arc::clone(&hisob);
        set.spawn(async move {
            // Qulf await orqali ushlab turiladi: tekshiruv va o'zgartirish bo'linmas
            let mut hisob = hisob.lock().await;
            let limit = hisob.limitni_tekshir().await;
            if hisob.balans + 50 <= limit {
                hisob.balans += 50;
            }
        });
    }
    while set.join_next().await.is_some() {}

    println!("yakuniy balans: {}", hisob.lock().await.balans);
}
```

```text
yakuniy balans: 350
```

Beshta task hisobga 50 qo'shadi, har biri avval tashqi servisdan limitni so'raydi (`await`). Qulf shu so'rov davomida ushlanadi, shuning uchun tekshirish va o'zgartirish orasida hech kim aralashmaydi: 100 + 5 x 50 = 350. Narxi: boshqa task'lar `lock().await`da navbatda kutadi. Qulfni uzoq ushlash ularni to'sadi, shu sabab bunday dizayn faqat bo'linmaslik shart bo'lgandagina to'g'ri.

## Chuqurroq: kanallar

Tokio to'rt turdagi kanal beradi. Ularning har biri ma'lum bir aloqa shakliga mo'ljallangan.

| Kanal | Yuboruvchilar / qabul qiluvchilar | Nima saqlaydi | Qachon |
|---|---|---|---|
| `mpsc` | ko'p / bitta | navbat (bounded yoki unbounded) | ish navbati, buyruqlar, hodisalar |
| `oneshot` | bitta / bitta | bitta qiymat | so'rovga javob, bir martalik signal |
| `broadcast` | ko'p / ko'p | halqa bufer, har qabul qiluvchi hammasini ko'radi | hodisa tarqatish (shutdown, yangilanish) |
| `watch` | bitta / ko'p | faqat oxirgi qiymat | konfiguratsiya, holat |

### mpsc: bounded va backpressure

`mpsc::channel(n)` sig'imi `n` bo'lgan bounded kanal. U 52-darsdagi `sync_channel`ning async varianti. To'lganda `send().await` joy bo'shaguncha kutadi (ishlab chiqaruvchi sekinlashadi), `try_send` esa kutmasdan `Err(TrySendError::Full(qiymat))` qaytaradi. Hamma `Sender` drop bo'lsa, `recv()` navbat bo'shagach `None` qaytaradi: bu kanalning tabiiy tugashi.

```rust run
use std::time::Duration;
use tokio::sync::mpsc;
use tokio::sync::mpsc::error::TrySendError;

#[tokio::main(flavor = "current_thread")]
async fn main() {
    let (tx, mut rx) = mpsc::channel::<u32>(2);

    // Sig'im 2: uchinchi try_send kutmasdan Full qaytaradi
    println!("1: {:?}", tx.try_send(1));
    println!("2: {:?}", tx.try_send(2));
    match tx.try_send(3) {
        Err(TrySendError::Full(qiymat)) => println!("3: kanal to'la, {qiymat} qaytarildi"),
        boshqa => println!("3: {boshqa:?}"),
    }

    // send().await esa joy bo'shaguncha kutadi: ishlab chiqaruvchi sekinlashadi
    let ishlab_chiqaruvchi = tokio::spawn(async move {
        for n in 3..=6 {
            tx.send(n).await.unwrap();
            println!("  yuborildi: {n}");
        }
        // tx shu yerda drop bo'ladi
    });

    tokio::time::sleep(Duration::from_millis(50)).await;
    while let Some(n) = rx.recv().await {
        println!("qabul: {n}");
    }
    ishlab_chiqaruvchi.await.unwrap();
    println!("kanal yopildi: recv() None qaytardi");
}
```

```text
1: Ok(())
2: Ok(())
3: kanal to'la, 3 qaytarildi
qabul: 1
qabul: 2
  yuborildi: 3
  yuborildi: 4
qabul: 3
qabul: 4
  yuborildi: 5
  yuborildi: 6
qabul: 5
qabul: 6
kanal yopildi: recv() None qaytardi
```

Birinchi ikki `try_send` muvaffaqiyatli, uchinchisi `Full` va qiymatni qaytaradi (yo'qolmaydi). Ishlab chiqaruvchi task `send(3)`da to'xtab turdi, qabul qiluvchi 1 va 2 ni olgach, joy bo'shadi. Chiqish tartibi `current_thread` runtime'da deterministik (59-dars): multi-thread'da `yuborildi` va `qabul` qatorlari boshqacha aralashishi mumkin. Unbounded kanalda (`unbounded_channel`) bunday to'xtatish yo'q: ishlab chiqaruvchi tez, iste'molchi sekin bo'lsa, xotira cheksiz o'sadi (66-dars).

### oneshot va actor uslubi

`oneshot` bitta qiymat uchun, odatda so'rovga javob sifatida. Tokio hujjati IO resursiga umumiy kirish kerak bo'lganda mutex o'rniga ushbu uslubni tavsiya qiladi: resursga bitta task egalik qiladi, boshqalar unga mpsc orqali buyruq yuboradi va javobni oneshot orqali oladi.

```rust run
use tokio::sync::{mpsc, oneshot};

enum Buyruq {
    Qosh {
        miqdor: f64,
        javob: oneshot::Sender<f64>,
    },
    Ol {
        javob: oneshot::Sender<f64>,
    },
}

/// Yoqilg'i hisobiga faqat shu task egalik qiladi; boshqalar xabar yuboradi.
async fn hisob_task(mut qabul: mpsc::Receiver<Buyruq>) {
    let mut jami = 0.0;
    while let Some(buyruq) = qabul.recv().await {
        match buyruq {
            Buyruq::Qosh { miqdor, javob } => {
                jami += miqdor;
                let _ = javob.send(jami);
            }
            Buyruq::Ol { javob } => {
                let _ = javob.send(jami);
            }
        }
    }
}

#[tokio::main]
async fn main() {
    let (tx, rx) = mpsc::channel(16);
    let task = tokio::spawn(hisob_task(rx));

    for miqdor in [12.5, 7.5, 20.0] {
        let (javob_tx, javob_rx) = oneshot::channel();
        tx.send(Buyruq::Qosh {
            miqdor,
            javob: javob_tx,
        })
        .await
        .unwrap();
        println!("+{miqdor} -> jami {}", javob_rx.await.unwrap());
    }

    let (javob_tx, javob_rx) = oneshot::channel();
    tx.send(Buyruq::Ol { javob: javob_tx }).await.unwrap();
    println!("hozirgi jami: {}", javob_rx.await.unwrap());

    drop(tx);
    task.await.unwrap();
    println!("hisob task'i kanal yopilgani uchun tugadi");
}
```

```text
+12.5 -> jami 12.5
+7.5 -> jami 20
+20 -> jami 40
hozirgi jami: 40
hisob task'i kanal yopilgani uchun tugadi
```

Mana nima bo'ldi. `hisob_task` `jami`ga yagona egasi, shuning uchun unda `Mutex` yo'q va data race bo'lishi mumkin emas. Buyruqlar kelish tartibida bajariladi. `Buyruq` enum'i har buyruq bilan javob kanalining `Sender`ini ham olib yuradi. Hamma `Sender` (`tx`) drop bo'lganda `recv()` `None` qaytaradi va task o'zi tugaydi: alohida to'xtatish signali kerak emas. Agar qabul qiluvchi javob bermasdan drop bo'lsa, `javob_rx.await` `RecvError` qaytaradi: buni ham qayta ishlash kerak (bu yerda `unwrap`dan foydalandik).

```mermaid
sequenceDiagram
    participant M as Mijoz task
    participant H as Hisob task (egasi)
    M->>H: mpsc: Qosh{miqdor, javob_tx}
    H->>H: jami += miqdor
    H-->>M: oneshot: yangi jami
    M->>H: mpsc: Ol{javob_tx}
    H-->>M: oneshot: jami
```

### broadcast: hamma hammasini oladi

`broadcast` har qabul qiluvchiga har xabarning nusxasini beradi (qiymat `Clone` bo'lishi kerak). Bounded halqa bufer ishlatadi: to'lganda eng eski qiymat ustiga yoziladi, shuning uchun yuboruvchi hech qachon kutmaydi, sekin qabul qiluvchi esa `RecvError::Lagged(n)` oladi. Xato qabul qiluvchini yopmaydi: u xohlasa davom ettiradi va keyingi `recv()` eng eski saqlanib qolgan xabarni beradi. Hujjatga ko'ra sig'im keyingi ikkining darajasigacha yuqoriga yaxlitlanadi (`channel(3)` aslida 4 ta joy), shuning uchun misolda 2 ishlatdik.

```rust run
use tokio::sync::broadcast;
use tokio::sync::broadcast::error::RecvError;

#[tokio::main]
async fn main() {
    let (tx, mut a) = broadcast::channel::<&str>(2);
    let mut b = tx.subscribe();

    tx.send("n1").unwrap();
    tx.send("n2").unwrap();
    println!("a: {:?}", a.recv().await);
    println!("a: {:?}", a.recv().await);
    println!("b: {:?}", b.recv().await);

    // Sig'im 2: b hali ikkita xabarni o'qimagan holda yana ikkitasini yuboramiz
    tx.send("n3").unwrap();
    tx.send("n4").unwrap();
    match b.recv().await {
        Err(RecvError::Lagged(n)) => println!("b {n} ta xabarni o'tkazib yubordi"),
        boshqa => println!("b: {boshqa:?}"),
    }
    println!("b: {:?}", b.recv().await);
    println!("b: {:?}", b.recv().await);
    println!("a: {:?}", a.recv().await);
}
```

```text
a: Ok("n1")
a: Ok("n2")
b: Ok("n1")
b 1 ta xabarni o'tkazib yubordi
b: Ok("n3")
b: Ok("n4")
a: Ok("n3")
```

`b` faqat `n1`ni o'qidi. Keyin yuboruvchi `n3` va `n4`ni yubordi: sig'im 2 bo'lgani uchun bufer avval `[n2, n3]`, so'ng `[n3, n4]` bo'ldi va `b` hali o'qimagan `n2` ustiga yozildi. Shu sababli `b`ning keyingi `recv()`i `Lagged(1)` qaytardi (bitta xabar o'tkazib yuborildi), undan keyingilari esa eng eski saqlanib qolgan `n3`dan davom etdi. `a` esa `n1` va `n2`ni allaqachon o'qib bo'lgan edi, shuning uchun hech narsa yo'qotmadi va `n3`ni oldi. Bu mexanizm hodisa tarqatish uchun mos (masalan, "servis to'xtayapti" signalini hamma task'ga yuborish), lekin har xabar muhim bo'lgan ish navbati uchun emas.

### watch: faqat oxirgi qiymat

`watch` bitta qiymat saqlaydi, yangi `send` eskisini almashtiradi. Qabul qiluvchi `changed().await` bilan o'zgarishni kutadi va `borrow()` bilan joriy qiymatni o'qiydi.

```rust run
use std::time::Duration;
use tokio::sync::watch;

#[derive(Debug)]
struct Sozlama {
    namuna_davri_ms: u64,
}

#[tokio::main]
async fn main() {
    let (tx, mut rx) = watch::channel(Sozlama {
        namuna_davri_ms: 1000,
    });

    let kuzatuvchi = tokio::spawn(async move {
        println!("boshlang'ich: {:?}", *rx.borrow());
        while rx.changed().await.is_ok() {
            // borrow() qisqa: await'dan oldin qo'yib yuboriladi
            let yangi = rx.borrow_and_update().namuna_davri_ms;
            println!("yangi davr: {yangi} ms");
        }
        println!("yuboruvchi yopildi");
    });

    tokio::time::sleep(Duration::from_millis(20)).await;
    tx.send(Sozlama {
        namuna_davri_ms: 500,
    })
    .unwrap();
    tokio::time::sleep(Duration::from_millis(20)).await;
    tx.send(Sozlama {
        namuna_davri_ms: 250,
    })
    .unwrap();
    tokio::time::sleep(Duration::from_millis(20)).await;
    drop(tx);
    kuzatuvchi.await.unwrap();
}
```

```text
boshlang'ich: Sozlama { namuna_davri_ms: 1000 }
yangi davr: 500 ms
yangi davr: 250 ms
yuboruvchi yopildi
```

Bu yerda muhim tafsilot: `rx.borrow()` qaytargan `Ref` ichida o'qish qulfi ushlanadi. Hujjat uni `.await` orqali ushlab turmaslikni, ayniqsa `!Send` future'larda, deadlock beradi deb ogohlantiradi, shuning uchun uni qisqa saqlab, qiymatni nusxalab chiqdik (`borrow_and_update().namuna_davri_ms`). Barcha `Sender` drop bo'lganda `changed()` `Err` qaytaradi va tsikl tugaydi.

## Qachon qo'llamaslik kerak

- **Tokio Mutex'ni "async kod" bo'lgani uchun tanlash.** Ichida `.await` bo'lmasa, std Mutex yengilroq va to'g'ri.
- **Qulfni uzoq ushlash.** Tashqi servisga so'rov qulf ichida bo'lsa, hamma task navbatda turadi. Imkon bo'lsa, ma'lumotni nusxalab olib, qulfni qo'yib yuboring, ishni qulf tashqarisida bajaring.
- **Unbounded kanal.** Iste'molchi sekinlashsa, xotira o'sadi. Bounded kanalning backpressure'i bu xatarni cheklaydi. Kanalga qancha navbat sig'ishi mumkinligi bo'yicha qaror qiling.
- **mpsc'ga hamma narsani o'tkazish.** Kichik hisoblagich uchun actor + oneshot ortiqcha: atomic yoki std Mutex oddiyroq.
- **Har xabar muhim bo'lganda broadcast.** Sekin qabul qiluvchi xabarlarni yo'qotadi (`Lagged`). Ish navbatlari uchun mpsc ishlating.
- **`oneshot` javobini e'tiborsiz qoldirish.** Qabul qiluvchi drop bo'lgan bo'lishi mumkin: `send` natijasini (`Result`) tekshiring.

## Boshqa tillar bilan: Node.js va Go

Node.js'da bitta thread bo'lgani uchun `await` orasida boshqa kod ishlashi mumkin, lekin parallel emas. Shu sababli umumiy hisoblagich `let n = counter; await x; counter = n + 1` kabi kodda baribir lost update beradi. Rust'dagi tokio Mutex xuddi shu muammoni hal qiladi (yuqoridagi `Hisob` misoli), faqat bu yerda qo'shimcha thread-poyga ham bor.

Go'da kanallar va `sync.Mutex` bor: `chan T` Tokio'dagi `mpsc`ga yaqin (bounded kanal to'lganda yuboruvchi bloklanadi, xuddi `send().await` kabi). Go'da `broadcast` va `watch` tayyor tip emas: ularni odatda kanal yopish yoki `sync.Cond` bilan yasaladi. Go'da mutex'ni blokirovka qilish goroutine'ni uxlatadi va runtime boshqa goroutine'ni ishlatadi, shuning uchun "async mutex" va "oddiy mutex" ajratilmaydi. Rust'da bu ajratish til darajasida (`Send`) majburiy, shuning uchun compiler xatosi sizni to'g'ri tanlovga undaydi.

## Xulosa

- Async kodda ham std `Mutex` to'g'ri va ko'pincha afzal; tokio `Mutex` faqat guard'ni `.await` orqali ushlash kerak bo'lganda yoki IO resursiga ketma-ket kirish uchun.
- `std::sync::MutexGuard` Send emas: u await orqali yashasa, spawn qilingan future Send bo'lmaydi. Guard'ni await'dan oldin qo'yib yuboring.
- `mpsc::channel(n)` bounded: to'lganda `send().await` kutadi (backpressure), `try_send` darhol `Full` qaytaradi; hamma Sender drop bo'lsa `recv()` `None` beradi.
- `oneshot` bitta javob uchun; mpsc + oneshot bilan "ma'lumotga egalik qiluvchi task" (actor) qulfsiz umumiy holat beradi.
- `broadcast` hamma qabul qiluvchiga hamma xabarni beradi, sekin qabul qiluvchi `Lagged(n)` bilan xabarlarni yo'qotadi; `watch` faqat oxirgi qiymatni saqlaydi.
- `watch::Ref` kabi guard'larni `.await` orqali ushlamang va kanal sig'imini ongli tanlang.
