---
n: 66
slug: async-tuzoqlar
title: "Async tuzoqlari: blocking kod, spawn_blocking, backpressure va graceful shutdown"
summary: "Async kodning eng ko'p uchraydigan production xatolari: runtime thread'ini bloklash va uni spawn_blocking bilan tuzatish, unbounded kanal va backpressure, Semaphore bilan parallellikni cheklash, graceful shutdown, unutilgan .await va runtime ichida block_on."
duration: 55
sources:
  - id: tokio-docs
    note: "tokio::task::spawn_blocking va block_in_place (current_thread'da panic), Builder::max_blocking_threads (standart 512), tokio::sync::Semaphore va mpsc::channel"
  - id: tokio-tutorial
    note: "Channels bo'limi: Backpressure and bounded channels; Topics: Graceful Shutdown (qachon to'xtashni aniqlash, hammaga aytish, kutish) va Bridging with sync code"
  - id: async-book
    note: "Part 1, IO and issues with blocking: nega async task'da blocking IO yomon, spawn_blocking (bekor qilib bo'lmaydi), Rayon bilan CPU ishi"
quiz:
  - q: "`current_thread` runtime'dagi async vazifa ichida `std::thread::sleep(Duration::from_millis(200))` chaqirilsa, shu runtime'dagi boshqa vazifalar uchun nima bo'ladi?"
    options:
      - "Hech narsa: runtime bloklanishni sezib, o'zi yangi thread ochadi"
      - "Faqat shu vazifa 200 ms kutadi, qolganlari bemalol ishlayveradi"
      - "Ular ham 200 ms to'xtaydi: yagona thread band, hech biri poll qilinmaydi"
      - "Kompilyator xato beradi: async kodda `thread::sleep` taqiqlangan"
    answer: 2
    explain: "Async vazifa `.await` nuqtasidagina executor'ga boshqaruvni qaytaradi. `std::thread::sleep` hech qachon qaytarmaydi, shuning uchun bu thread'dagi barcha vazifalar to'xtaydi. Kompilyator bunga xato bermaydi (u shunchaki oddiy funksiya chaqiruvi). `multi_thread`da boshqa worker'lar ishlayveradi, lekin bitta worker kamayadi."
  - q: "Quyidagilardan qaysi biri `spawn_blocking` uchun mos ish EMAS?"
    options:
      - "Sinxron kutubxona orqali 300 ms davom etadigan fayl o'qish"
      - "Tashqaridan to'xtatilmaydigan cheksiz server loop"
      - "Katta rasmni 5 soniya davomida siqadigan og'ir CPU ishi"
      - "Bir martalik, CPU'ni og'ir band qiladigan parol hash hisobi"
    answer: 1
    explain: "`spawn_blocking` ichidagi kodni `abort()` bilan bekor qilib bo'lmaydi va u blocking pool'dan (standart 512 thread) bitta thread'ni egallaydi. Tugamaydigan ish pool'ni to'ldirib qo'yadi, bunday ish uchun alohida `std::thread::spawn` yaxshiroq. Qolgan uchtasi tugaydigan, cheklangan ishlar."
  - q: "`mpsc::unbounded_channel` o'rniga `mpsc::channel(100)` ishlatishning asosiy ma'nosi nima?"
    options:
      - "Xabarlar iste'molchiga unbounded kanalga qaraganda ancha tezroq yetib boradi"
      - "Kanal bir vaqtning o'zida 100 tagacha iste'molchi bilan ishlay oladi"
      - "Xabar yo'qolmasligi kafolatlanadi, ishlab chiqaruvchi esa hech qachon kutmaydi"
      - "Sekin iste'molchida `send().await` kutadi: xotira cheksiz o'smaydi"
    answer: 3
    explain: "Chegaralangan kanal tizimga yukni o'zi boshqarish imkonini beradi: to'lgan kanalda `send` kutadi, `try_send` esa `Full` xatosini qaytaradi. Unbounded kanalda ishlab chiqaruvchi tezroq bo'lsa, xabarlar xotirada to'planaveradi va oxir-oqibat xotira tugaydi. Tezlik bilan va ko'p iste'molchi bilan aloqasi yo'q (mpsc baribir bitta iste'molchi)."
  - q: "`async fn saqla() { ... }` ni `saqla();` deb (`.await`siz) chaqirdingiz. Nima bo'ladi?"
    options:
      - "Funksiya fonda alohida task bo'lib o'zi ishga tushadi"
      - "Hech narsa bajarilmaydi: future drop bo'lib ketadi"
      - "Funksiya sinxron bajariladi, `.await` esa ixtiyoriy"
      - "Runtime panic: future'ni kutmay tashlash taqiqlangan"
    answer: 1
    explain: "Future'lar dangasa (58-dars): poll qilinmaguncha hech narsa qilmaydi. `saqla()` faqat future qiymatini yaratadi, u darhol drop bo'ladi va compiler `unused_must_use` ogohlantirishini beradi. Fon ishga tushirish uchun `tokio::spawn(saqla())`, kutish uchun `saqla().await` kerak. JavaScript'dan farq: Promise darhol ishlay boshlaydi, Rust future'i esa yo'q."
  - q: "Bir vaqtda ko'pi bilan 3 ta tashqi so'rov yuborilishi kerak, lekin 1000 ta vazifa spawn qilingan. Qaysi vosita shu uchun?"
    options:
      - "`Semaphore::new(3)`: har vazifa permit'ni ishi tugaguncha ushlab turadi"
      - "`Mutex<u32>` hisoblagich va joy bo'shashini tsiklda sleep bilan kutish"
      - "`mpsc::unbounded_channel` ochib, so'rovlarni u orqali navbatlash"
      - "Har so'rovni `spawn_blocking` ga berib, pool'ga cheklashni qoldirish"
    answer: 0
    explain: "Semaphore ruxsatlar (permit) soni bilan parallellikni cheklaydi: permit tugasa, `acquire` kutadi, permit drop bo'lganda qaytadi. Mutex+sleep band kutish, unbounded kanal esa umuman cheklamaydi, `spawn_blocking` esa async ishni cheklash uchun emas."
  - q: "Async funksiya ichida `Runtime::new().unwrap().block_on(fut)` yozildi. Natija?"
    options:
      - "Ishlaydi, faqat ichki runtime yaratilgani uchun biroz sekinroq"
      - "E0277 xatosi: `block_on` ni async funksiya ichida yozib bo'lmaydi"
      - "Runtime panic: `Cannot start a runtime from within a runtime`"
      - "Deadlock: ikkala runtime bir-birini jim kutadi, panic chiqmaydi"
    answer: 2
    explain: "tokio bu holatni ataylab ushlaydi: runtime thread'ini bloklash boshqa vazifalarni to'xtatadi, shuning uchun u panic qiladi va `.await` ishlatishni tavsiya qiladi. Kompilyator tekshirmaydi, chunki `block_on` oddiy sinxron funksiya. Sinxron kod ichidan async chaqirish kerak bo'lsa, `Handle` yoki alohida runtime tashqarida ishlatiladi (Bridging with sync code)."
task:
  title: "Blocking ishni spawn_blocking'ga ko'chirish"
  prompt: |
    `tahlil()` og'ir blocking ish (100 ms davomida thread'ni band qiladi). `main` `current_thread` runtime'da ishlaydi va fon vazifa har 10 ms da hisoblagichni oshiradi. Hozir `tahlil()` to'g'ridan-to'g'ri async kontekstda chaqirilgani uchun fon vazifa 100 ms davomida bir marta ham ishlay olmaydi va `assert!(n >= 5)` ishlamay qoladi (panic).

    Faqat `main` ichidagi bitta qatorni o'zgartiring: `tahlil` ni shunday chaqiringki, runtime thread'i band bo'lmasin. `tahlil` funksiyasining o'zi o'zgarmasin. Natija: `natija = 42, tahlil paytida urishlar = ...` (urishlar soni 5 dan kam bo'lmasin).
  lang: rust
  starter: |
    use std::sync::Arc;
    use std::sync::atomic::{AtomicU32, Ordering};
    use std::time::Duration;
    use tokio::time::sleep;

    fn tahlil() -> u32 {
        // og'ir blocking ish: thread'ni 100 ms band qiladi
        std::thread::sleep(Duration::from_millis(100));
        42
    }

    #[tokio::main(flavor = "current_thread")]
    async fn main() {
        // fon vazifasi: har 10 ms da bitta "urish"
        let urishlar = Arc::new(AtomicU32::new(0));
        let fon = urishlar.clone();
        tokio::spawn(async move {
            loop {
                sleep(Duration::from_millis(10)).await;
                fon.fetch_add(1, Ordering::SeqCst);
            }
        });

        sleep(Duration::from_millis(5)).await;
        let natija = tahlil();
        let n = urishlar.load(Ordering::SeqCst);
        println!("natija = {natija}, tahlil paytida urishlar = {n}");
        assert!(
            n >= 5,
            "fon vazifasi tahlil paytida ishlay olmadi: {n} urish"
        );
    }
  solution: |
    use std::sync::Arc;
    use std::sync::atomic::{AtomicU32, Ordering};
    use std::time::Duration;
    use tokio::time::sleep;

    fn tahlil() -> u32 {
        // og'ir blocking ish: thread'ni 100 ms band qiladi
        std::thread::sleep(Duration::from_millis(100));
        42
    }

    #[tokio::main(flavor = "current_thread")]
    async fn main() {
        // fon vazifasi: har 10 ms da bitta "urish"
        let urishlar = Arc::new(AtomicU32::new(0));
        let fon = urishlar.clone();
        tokio::spawn(async move {
            loop {
                sleep(Duration::from_millis(10)).await;
                fon.fetch_add(1, Ordering::SeqCst);
            }
        });

        sleep(Duration::from_millis(5)).await;
        let natija = tokio::task::spawn_blocking(tahlil).await.unwrap();
        let n = urishlar.load(Ordering::SeqCst);
        println!("natija = {natija}, tahlil paytida urishlar = {n}");
        assert!(
            n >= 5,
            "fon vazifasi tahlil paytida ishlay olmadi: {n} urish"
        );
    }
  solutionNotes: |
    - Starter'da `tahlil()` sinxron funksiya: `std::thread::sleep` (yoki CPU ishi) runtime'ning yagona thread'ini 100 ms band qiladi, shuning uchun fon vazifa poll qilinmaydi va hisoblagich 0 qoladi.
    - `tokio::task::spawn_blocking(tahlil).await.unwrap()` ishni alohida blocking thread'ga beradi. Async vazifa `.await` da to'xtaydi va runtime thread'i fon vazifani ishlata oladi (taxminan 9 urish).
    - `.unwrap()` `JoinError`ga: blocking ish panic qilsa, shu yerda bilinadi (60-dars).
    - `block_in_place` bu yerda ishlamaydi: u `current_thread` runtime'da panic qiladi. `multi_thread`da ishlaydi, lekin spawn_blocking xavfsizroq va oddiyroq standart tanlov.
    - Ish tugamasa yoki tugamaydigan bo'lsa, `spawn_blocking` emas, alohida `std::thread` yaxshiroq: blocking pool'dagi ish bekor qilinmaydi.
  checklist:
    - "Kod kompilyatsiya bo'ladi, `assert!` o'tadi va `natija = 42` chiqadi"
    - "`tahlil` `spawn_blocking` orqali chaqirilgan va natija `.await` qilingan"
    - "`tahlil` funksiyasi o'zgarmagan"
    - "Nega `current_thread`da blocking kod hamma vazifani to'xtatishi tushuntirilgan"
---

## Muammo

Oldingi darslarda async Rust'ning mexanizmini o'rgandik: future, poll, task, select!, Pin. Bu darsda amalda eng ko'p pul va vaqtga tushadigan narsani ko'ramiz: kod kompilyatsiya bo'ladi, testlardan o'tadi, lekin production'da sekinlashadi, xotirani yeydi yoki to'xtashda ma'lumot yo'qotadi. Bu xatolarning hammasi bir ildizdan o'sadi: async vazifa executor bilan hamkorlikda ishlaydi, hamkorlik buzilsa, hamma yutqazadi.

Node.js'dan kelgan odamga bu tanish: JavaScript'da ham event loop yagona thread'da ishlaydi va `fs.readFileSync` yoki 5 soniyalik `for` tsikli butun serverni qotiradi. Rust'da muammo xuddi shunday, faqat yana uchta jihati bor. Birinchidan, tokio'da bir nechta worker thread bor, shuning uchun bitta blocking chaqiruv hamma narsani darhol qotirmaydi va xato ko'pincha faqat yuk ostida bilinadi. Ikkinchidan, kompilyator blocking chaqiruvni async ichida ham, oddiy funksiyada ham bir xil ko'radi, ogohlantirmaydi. Uchinchidan, Rust future'lari dangasa, shuning uchun `.await`ni unutish JavaScript'dan farqli, hech narsa qilmaslikka olib keladi.

Bu darsda beshta tuzoqni birma-bir ko'ramiz: blocking kod, cheksiz navbat, cheksiz parallellik, noto'g'ri to'xtash va "o'z-o'ziga" runtime ochish. Har biri uchun ishlaydigan kod, haqiqiy natija va tuzatish bor.

## Asosiy g'oya

### Tuzoq 1: runtime thread'ini bloklash

Qoida oddiy: **async vazifa faqat `.await` nuqtasida executor'ga boshqaruvni qaytaradi.** Ikki `.await` orasidagi kod to'xtovsiz ishlaydi va shu vaqt ichida o'sha thread'da boshqa vazifa ishlay olmaydi. Async kitobidagi amaliy qoida: kod 10-100 mikrosekunddan ko'p vaqt yield nuqtasiga (`.await`ga) duch kelmasdan ishlamasligi kerak. Blocking chaqiruvlarga misollar: `std::thread::sleep`, `std::fs::read`, sinxron DB drayver, `Mutex::lock` uzoq ushlangan holatda, katta JSON'ni parse qilish, parol hash, rasm siqish.

Buni sezish uchun eng sodda sinov: bitta thread'li (`current_thread`) runtime'da fon vazifa har 20 ms da "uradi", asosiy vazifa esa 200 ms blocking kod chaqiradi. Fon vazifa ketma-ket urishlar orasidagi eng katta tanaffusni o'lchaydi.

```rust run
use std::time::Duration;
use tokio::time::{Instant, sleep};

#[tokio::main(flavor = "current_thread")]
async fn main() {
    // fon vazifasi: har 20 ms da "urish" qayd qiladi va eng katta tanaffusni o'lchaydi
    let kuzatuvchi = tokio::spawn(async {
        let mut eng_katta = Duration::ZERO;
        let mut oldingi = Instant::now();
        for _ in 0..15 {
            sleep(Duration::from_millis(20)).await;
            let hozir = Instant::now();
            eng_katta = eng_katta.max(hozir - oldingi);
            oldingi = hozir;
        }
        eng_katta
    });

    sleep(Duration::from_millis(50)).await;
    // XATO: blocking kod async vazifa ichida: butun thread 200 ms qotadi
    std::thread::sleep(Duration::from_millis(200));

    let eng_katta = kuzatuvchi.await.unwrap();
    println!(
        "tanaffus 150 ms dan katta bo'lganmi: {}",
        eng_katta.as_millis() > 150
    );
}
```

```text
tanaffus 150 ms dan katta bo'lganmi: true
```

Tanaffus 150 ms dan katta: fon vazifa 200 ms davomida bir marta ham ishlamadi. Aniq millisekundlar mashinaga bog'liq, shuning uchun faqat `> 150` shartini chiqardik. Haqiqiy serverda bu "hamma so'rov bir vaqtda qotdi va keyin birdan yugurdi" ko'rinishida bo'ladi.

Tuzatish: og'ir ishni runtime thread'idan olib, alohida blocking pool'ga berish. `tokio::task::spawn_blocking` oddiy sinxron closure oladi, uni boshqa thread'da bajaradi va `JoinHandle` qaytaradi: uni `.await` qilsangiz, async vazifa to'xtaydi (thread'ni bloklamasdan), runtime esa ishlayveradi.

```rust run
use std::time::Duration;
use tokio::time::{Instant, sleep};

fn og_ir_hisob() -> u64 {
    // CPU yoki blocking I/O o'rniga: thread'ni 200 ms band qiladi
    std::thread::sleep(Duration::from_millis(200));
    42
}

#[tokio::main(flavor = "current_thread")]
async fn main() {
    let kuzatuvchi = tokio::spawn(async {
        let mut eng_katta = Duration::ZERO;
        let mut oldingi = Instant::now();
        for _ in 0..15 {
            sleep(Duration::from_millis(20)).await;
            let hozir = Instant::now();
            eng_katta = eng_katta.max(hozir - oldingi);
            oldingi = hozir;
        }
        eng_katta
    });

    sleep(Duration::from_millis(50)).await;
    // to'g'ri: og'ir ish alohida blocking thread'da, runtime thread'i bo'sh
    let natija = tokio::task::spawn_blocking(og_ir_hisob).await.unwrap();

    let eng_katta = kuzatuvchi.await.unwrap();
    println!("natija = {natija}");
    println!(
        "tanaffus 150 ms dan katta bo'lganmi: {}",
        eng_katta.as_millis() > 150
    );
}
```

```text
natija = 42
tanaffus 150 ms dan katta bo'lganmi: false
```

Endi tanaffus 150 ms dan kichik: runtime thread'i bo'sh bo'ldi va fon vazifa urishni davom ettirdi.

`spawn_blocking` haqida bilish kerak bo'lgan narsalar:

- Closure oddiy kod, async emas va ichida `.await` bo'lmaydi.
- Blocking pool alohida: standart chegara 512 thread (`Builder::max_blocking_threads`) va bu async worker'lar sonidan tashqari. Ish bo'lmasa, thread'lar yopiladi.
- Ish boshlangach uni `abort()` bilan to'xtatib bo'lmaydi. Shuning uchun u tugaydigan ishlar uchun: fayl o'qish, hash, siqish. Tugamaydigan loop (masalan, sinxron tinglovchi) uchun `std::thread::spawn` yaxshiroq, aks holda pool'dan bitta thread abadiy band bo'ladi.
- `JoinHandle` natijasi `Result<T, JoinError>`: blocking closure panic qilsa, bu yerda ko'rinadi (60-dars).

Boshqa variantlar va qachon ular mos:

| Ish turi | Vosita |
|---|---|
| Sinxron I/O, bir martalik og'ir hisob | `spawn_blocking` |
| Uzoq davom etadigan CPU ishi (ko'p parallel) | `rayon` va natijani `oneshot` kanal bilan qaytarish (async-book shunday ko'rsatadi) |
| Tugamaydigan blocking loop | `std::thread::spawn` |
| `multi_thread`da qisqa blocking, closure'ni joyida bajarish | `task::block_in_place` (`current_thread`da panic qiladi) |

Eslatma: `tokio::fs` ham ichkarida shu `spawn_blocking`dan foydalanadi, shuning uchun u "haqiqiy async fayl I/O" emas, qulay o'ram.

### Tuzoq 2: cheksiz navbat va backpressure

Ishlab chiqaruvchi iste'molchidan tezroq bo'lsa, ularning orasidagi navbat o'sadi. Cheksiz navbat (`mpsc::unbounded_channel`) o'sishni to'xtatmaydi: xotira to'lguncha xabarlar yig'iladi, server esa oldindan aytib bo'lmaydigan tarzda qulaydi (tokio tutorial ham shunday ogohlantiradi). Hal qilish yo'li: **chegaralangan kanal**. U to'lganda ishlab chiqaruvchi sekinlashadi: yukni teskari tomonga uzatish backpressure deyiladi.

Chegaralangan kanalda `send(..).await` joy bo'shaguncha kutadi, `try_send` esa kutmaydi va `Full` xatosini qaytaradi. Quyidagi kod sig'imi 2 bo'lgan kanalda ikkala xulqni ko'rsatadi:

```rust run
use tokio::sync::mpsc;
use tokio::sync::mpsc::error::TrySendError;

#[tokio::main]
async fn main() {
    // sig'imi 2 bo'lgan kanal: iste'molchi hali o'qimagan
    let (tx, mut rx) = mpsc::channel::<u32>(2);

    for n in 1..=3 {
        match tx.try_send(n) {
            Ok(()) => println!("{n}: yuborildi"),
            Err(TrySendError::Full(n)) => {
                println!("{n}: kanal to'la, ishlab chiqaruvchi kutishi kerak")
            }
            Err(TrySendError::Closed(_)) => println!("kanal yopilgan"),
        }
    }

    // iste'molchi bitta xabar olgach, joy bo'shaydi
    println!("olindi: {:?}", rx.recv().await);
    println!("4: {:?}", tx.try_send(4).is_ok());

    // send().await esa to'lgan kanalda kutadi (backpressure), xato qaytarmaydi
    let ishlab_chiqaruvchi = tokio::spawn(async move {
        for n in 5..=7 {
            tx.send(n).await.unwrap();
        }
    });
    let mut olingan = Vec::new();
    while let Some(n) = rx.recv().await {
        olingan.push(n);
    }
    ishlab_chiqaruvchi.await.unwrap();
    println!("qolganlar: {olingan:?}");
}
```

```text
1: yuborildi
2: yuborildi
3: kanal to'la, ishlab chiqaruvchi kutishi kerak
olindi: Some(1)
4: true
qolganlar: [2, 4, 5, 6, 7]
```

Uchinchi xabar sig'maydi va qiymati xato ichida qaytadi (`TrySendError::Full(n)`), shuning uchun uni yo'qotmasdan qayta urinish mumkin. Iste'molchi bittasini olgach, joy bo'shaydi va `4` o'tadi. Oxirida `send().await` ishlatadigan ishlab chiqaruvchi iste'molchi bilan teng qadam tashlaydi. `3` xabar oxirgi ro'yxatda yo'q: uni `try_send` rad etgan edi va hech kim qayta yubormadi. `try_send` bilan rad etilgan xabarni nima qilish (qayta urinish yoki tashlash) siz hal qiladigan masala.

Qaysi variant qachon: kanal to'lganda ishlab chiqaruvchi kutishi mumkin bo'lsa, `send().await` (odatiy). So'rovni rad etish kerak bo'lsa (masalan, server ortiqcha yuk ostida "503" qaytaradi), `try_send` yoki `reserve`. Sig'imni "katta bo'lsin" deb 1_000_000 qilish unbounded bilan deyarli bir xil: sig'im real yukni va xabar o'lchamini hisobga olib tanlanadi.

### Tuzoq 3: cheksiz parallellik

`tokio::spawn` arzon, shuning uchun 100 000 ta so'rovni darhol spawn qilish ko'pincha ishlaydi, lekin tashqi resurs (DB ulanish pool'i, tashqi API, fayl deskriptorlari) bunchalik ko'tarmaydi. Spawn'ning o'zi parallellikni cheklamaydi. Cheklash uchun `tokio::sync::Semaphore`: unda `N` ta ruxsat (permit) bor, vazifa ishni boshlashdan oldin birini oladi, tugagach (permit drop bo'lganda) qaytaradi.

```rust run
use std::sync::Arc;
use std::sync::atomic::{AtomicUsize, Ordering};
use std::time::Duration;
use tokio::sync::Semaphore;
use tokio::time::sleep;

#[tokio::main]
async fn main() {
    let ruxsat = Arc::new(Semaphore::new(3));
    let ayni_paytda = Arc::new(AtomicUsize::new(0));
    let eng_kop = Arc::new(AtomicUsize::new(0));

    let mut vazifalar = Vec::new();
    for _ in 0..12 {
        let ruxsat = ruxsat.clone();
        let ayni_paytda = ayni_paytda.clone();
        let eng_kop = eng_kop.clone();
        vazifalar.push(tokio::spawn(async move {
            // permit olinmaguncha vazifa kutadi; drop bo'lganda qaytariladi
            let _permit = ruxsat.acquire_owned().await.unwrap();
            let hozir = ayni_paytda.fetch_add(1, Ordering::SeqCst) + 1;
            eng_kop.fetch_max(hozir, Ordering::SeqCst);
            sleep(Duration::from_millis(20)).await;
            ayni_paytda.fetch_sub(1, Ordering::SeqCst);
        }));
    }
    for v in vazifalar {
        v.await.unwrap();
    }
    println!(
        "bir paytdagi eng ko'p ish: {}",
        eng_kop.load(Ordering::SeqCst)
    );
}
```

```text
bir paytdagi eng ko'p ish: 3
```

12 ta vazifa spawn qilindi, lekin bir paytda 3 tadan ko'p ish bajarilmadi. Muhim detal: `acquire_owned()` permit'ni vazifa ichida ushlab turadigan qiymat qaytaradi (`_permit`), u scope oxirida avtomatik qaytariladi. Agar o'zgaruvchiga nom bermasdan `let _ = ...` yozsangiz, permit darhol drop bo'ladi va cheklash ishlamaydi. `_permit` nomi buning uchun ataylab.

### Tuzoq 4: noto'g'ri to'xtash (graceful shutdown)

`Ctrl+C` bosilganda yoki deploy paytida jarayon to'xtatilganda ishlayotgan vazifalar hamma yarim ishini tashlab ketadi: yozilmagan buferlar, ochiq tranzaksiyalar, yo'qolgan xabarlar. Tokio topics bo'limi graceful shutdown'ni uch qismga bo'ladi:

1. qachon to'xtashni bilish (odatda `tokio::signal::ctrl_c()` yoki boshqa shart),
2. hamma qismga to'xtashni aytish,
3. hamma qism tugashini kutish.

Quyidagi kodda 3 ishchi `select!` da ikki narsani kutadi: signal (`watch` kanali) va oddiy ish. Signal kelganda ishchi tsikldan chiqadi, o'z tozalashini bajaradi va natijani yuboradi. Asosiy vazifa esa `JoinSet` bilan hammasi tugashini kutadi.

```rust run
use std::time::Duration;
use tokio::sync::{mpsc, watch};
use tokio::task::JoinSet;
use tokio::time::sleep;

async fn ishchi(id: u32, mut to_xtash: watch::Receiver<bool>, natija: mpsc::Sender<String>) {
    loop {
        tokio::select! {
            _ = to_xtash.changed() => break,
            _ = sleep(Duration::from_millis(10)) => {} // bu yerda ish bajariladi
        }
    }
    // to'xtash signalidan keyin tozalash: yarim qolgan ishni yakunlaymiz
    natija
        .send(format!("ishchi {id}: tozalandi"))
        .await
        .unwrap();
}

#[tokio::main]
async fn main() {
    let (to_xtash_tx, to_xtash_rx) = watch::channel(false);
    let (natija_tx, mut natija_rx) = mpsc::channel(8);

    let mut ishchilar = JoinSet::new();
    for id in 1..=3 {
        ishchilar.spawn(ishchi(id, to_xtash_rx.clone(), natija_tx.clone()));
    }
    drop(natija_tx);

    sleep(Duration::from_millis(50)).await;
    println!("signal yuborilmoqda");
    to_xtash_tx.send(true).unwrap();

    // hamma ishchi tugashini kutamiz: buni "graceful" shutdown qiladi
    while ishchilar.join_next().await.is_some() {}

    let mut xabarlar = Vec::new();
    while let Some(x) = natija_rx.recv().await {
        xabarlar.push(x);
    }
    xabarlar.sort();
    for x in xabarlar {
        println!("{x}");
    }
    println!("hamma to'xtadi");
}
```

```text
signal yuborilmoqda
ishchi 1: tozalandi
ishchi 2: tozalandi
ishchi 3: tozalandi
hamma to'xtadi
```

`watch` bu yerga mos, chunki qiymat bitta (to'xtash kerakmi?) va har ishchi o'z `Receiver`iga ega. `broadcast` va `CancellationToken` (`tokio-util` crate'ida) ham xuddi shu maqsadga xizmat qiladi. Asosiy qism uchinchi qadam: `join_next()` tsikli hamma ishchi tugaguncha qaytmaydi. `abort()` bilan vazifani to'g'ridan-to'g'ri o'ldirsangiz, u keyingi `.await` da to'xtaydi va tozalash kodi umuman bajarilmaydi (62-dars: cancellation). Graceful shutdown ataylab "bekor qilish"ning teskarisi: vazifa o'zi tugatadi.

Eslatma: `select!` tarmoqlarni tasodifiy tartibda tekshiradi. To'xtash signali doim ustun bo'lishi kerak bo'lsa, `biased;` ishlating (62-dars).

### Tuzoq 5: `.await`ni unutish

JavaScript'da `saqla()` chaqirilgan zahoti ish boshlanadi (Promise eager). Rust'da esa future dangasa: poll qilinmaguncha hech narsa qilmaydi (58-dars). `.await`ni unutish shuning uchun jim xato bo'lib qoladi: kod kompilyatsiya bo'ladi, lekin ish bajarilmaydi. Yaxshiki, kompilyator bu holatni ogohlantirish bilan ushlaydi:

```rust
use std::time::Duration;
use tokio::time::sleep;

async fn saqla() {
    sleep(Duration::from_millis(10)).await;
    println!("saqlandi");
}

#[tokio::main]
async fn main() {
    saqla();
    println!("tugadi");
}
```

Bu kod kompilyatsiya bo'ladi, lekin `saqla` hech qachon bajarilmaydi (dastur faqat `tugadi` deb yozadi). `rustc` quyidagi ogohlantirishni beradi:

```text
warning: unused implementer of `Future` that must be used
  --> src/main.rs:11:5
   |
11 |     saqla();
   |     ^^^^^^^
   |
   = note: futures do nothing unless you `.await` or poll them
   = note: `#[warn(unused_must_use)]` (part of `#[warn(unused)]`) on by default
```

Ogohlantirishni e'tiborsiz qoldirmang: CI'da `#![deny(unused_must_use)]` yoki `cargo clippy -- -D warnings` shu xatoni build'ni to'xtatadigan qiladi. Shunga o'xshash holat: `tokio::spawn(..)` qaytargan `JoinHandle`ni tashlab yuborish xato emas (vazifa baribir ishlaydi), lekin panic va natija jimgina yo'qoladi (60-dars).

## Misol: Tuzoq 6: runtime ichida runtime

Sinxron koddan async chaqirish uchun `Runtime::block_on` bor. Xato odat: async funksiya ichida shuni chaqirish, chunki "future'ni natijasigacha kutish kerak" tuyuladi.

```rust
use tokio::runtime::Runtime;

async fn ichki() -> u32 {
    7
}

#[tokio::main]
async fn main() {
    let rt = Runtime::new().unwrap();
    // XATO: async kontekst ichida runtime ichida runtime ishga tushirish
    let n = rt.block_on(ichki());
    println!("{n}");
}
```

Bu kod kompilyatsiya bo'ladi, lekin ishga tushganda panic qiladi:

```text
thread 'main' (29342) panicked at /root/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/tokio-1.54.1/src/runtime/scheduler/multi_thread/mod.rs:89:9:
Cannot start a runtime from within a runtime. This happens because a function (like `block_on`) attempted to block the current thread while the thread is being used to drive asynchronous tasks. If you are in an async function, use `.await` on the future instead of blocking on it.
```

Sabab yuqoridagi birinchi tuzoq bilan bir xil: `block_on` thread'ni bloklaydi, bu thread esa allaqachon runtime'ning vazifalarini yuritayotgan edi. Tokio buni ataylab ushlaydi va yechimni xato matnida aytadi: async funksiya ichida `.await` ishlating. Teskari yo'nalish (sinxron koddan async chaqirish) uchun tokio'ning Bridging with sync code qo'llanmasi runtime'ni bir marta yaratib, `Handle` orqali ishlatishni ko'rsatadi.

## Chuqurroq: blocking kodni qanday topish

Eng qiyin tomoni: blocking kod xato bermaydi. Shu sababli amaliy belgilar:

- **Tail latency o'sadi, o'rtacha esa yaxshi turadi.** Bitta blocking chaqiruv thread'ni band qilsa, shu thread'dagi boshqa vazifalar kutadi. Ko'p so'rovlar tez, ba'zilari juda sekin: bu odatiy belgi.
- **CPU past, so'rovlar sekin.** Thread'lar `sleep` yoki I/O'da band, hisoblash yo'q. Bu sinxron I/O yoki sinxron kutubxona (DB drayver, `std::fs`) ishorasi.
- **Bitta core 100%, qolganlari bo'sh.** Uzoq CPU ishi bitta worker'da ketmoqda.
- **`tokio-console`** va `tracing` har vazifaning "busy" va "idle" vaqtini ko'rsatadi: uzoq "busy" vaqtli vazifa ayblanadi.

Qoida sifatida async vazifada quyidagilar qizil bayroq: `std::fs`, `std::net`, `std::thread::sleep`, sinxron `reqwest::blocking`, hajmi noma'lum `Vec` bo'yicha og'ir tsikl, ushlangan `std::sync::Mutex` ichida uzoq ish (63-dars). Hammasi uchun tuzatish bir xil naqsh: async ekvivalentini ishlating yoki `spawn_blocking`/`rayon`ga ko'chiring.

## Qachon qo'llamaslik kerak

- **Hamma narsani `spawn_blocking`ga o'rash.** U har chaqiruvda thread almashtirish narxini to'laydi (microsecond'lar), kichik ishlar uchun arzimaydi. Qisqa (o'nlab mikrosekund) sinxron ish async kodda bemalol bajariladi.
- **Chegarasiz parallellik uchun Semaphore'siz `spawn` tsikli.** Tashqi resurs bor joyda parallellikni cheklang; faqat ichki, arzon ishda cheklash shart emas.
- **Kanal sig'imini bo'sh joyni yashirish uchun oshirish.** Sig'imni 10 000 000 ga ko'tarish muammoni kechiktiradi, hal qilmaydi: navbat nega o'sayotganini aniqlang.
- **`block_in_place`ni `current_thread`da ishlatish.** U u yerda panic qiladi; testlarda `#[tokio::test]` standart `current_thread` ekanini unutmang.
- **Hamma to'xtashni graceful qilish.** Idempotent, qisqa vazifalar uchun oddiy `abort` yetarli. Graceful shutdown yozilmagan ma'lumot, ochiq tranzaksiya yoki yarim yuborilgan javob bor joyda kerak.

## Boshqa tillar bilan: Node.js va Go

Node.js'da blocking muammosi xuddi shunday: `fs.readFileSync`, og'ir `JSON.parse` yoki `crypto.pbkdf2Sync` event loop'ni qotiradi. Yechim ham o'xshash: Worker threads yoki `libuv` thread pool (u fayl I/O va ba'zi crypto'ni avtomatik alohida thread'da bajaradi). Tokio'ning `spawn_blocking` pool'i shunga o'xshash. Farq: Node'da yagona event loop bor, Rust'da esa bir nechta worker, shuning uchun bitta blocking chaqiruv hamma narsani darhol to'xtatmaydi.

Go'da bu muammo deyarli yo'q: scheduler goroutine blocking system call'ga kirsa, uni boshqa OS thread'ga o'tkazadi va CPU ishi uchun ham preemption bor. Buning narxi: har goroutine'ga stack va runtime murakkabligi. Rust'da async kooperativ va nol narxli, lekin hamkorlik dasturchi zimmasida. Kanallarda esa Go'ning `make(chan T, n)` ham xuddi shunday chegaralangan kanal va to'lganda yuboruvchi bloklanadi, Node.js'ning stream'lari esa `highWaterMark` va `drain` hodisasi bilan backpressure beradi: g'oya hamma joyda bir xil.

## Xulosa

- Async vazifa faqat `.await` da executor'ga boshqaruv beradi. Blocking chaqiruv (`std::thread::sleep`, `std::fs`, sinxron DB, og'ir hisob) shu thread'dagi hamma vazifani to'xtatadi, kompilyator esa bu haqda ogohlantirmaydi.
- Blocking ishni `spawn_blocking` bilan blocking pool'ga (standart 512 thread) ko'chiring, CPU ishi ko'p bo'lsa `rayon`, tugamaydigan loop uchun `std::thread::spawn`. `spawn_blocking`dagi ishni bekor qilib bo'lmaydi.
- Cheksiz navbat xotirani yeydi. Chegaralangan `mpsc::channel(n)` backpressure beradi: `send().await` kutadi, `try_send` `Full` qaytaradi.
- `tokio::spawn` parallellikni cheklamaydi: tashqi resurs uchun `Semaphore` ishlating va permit'ni ish tugaguncha ushlang (`_permit`).
- Graceful shutdown uch qadam: to'xtash sababini bilish, hammaga signal berish (`watch`, `broadcast`, `CancellationToken`), `JoinSet` bilan hammani kutish. `abort()` tozalashni o'tkazib yuboradi.
- `.await`siz future hech narsa qilmaydi (`unused_must_use` ogohlantirishi), runtime ichida `block_on` esa panic qiladi: async ichida doim `.await`.
