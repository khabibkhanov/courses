---
n: 62
slug: select-cancellation
title: "select!, timeout va cancellation safety"
summary: "tokio::select! va timeout qanday ishlaydi, Rust'da bekor qilish nega future'ni drop qilish bo'lib, faqat await nuqtalarida yuz beradi, cancellation safety nima va qaysi operatsiyalar xavfsiz, select! tsiklida yo'qoladigan ma'lumot va qayta boshlanadigan timer xatolari."
duration: 55
sources:
  - id: tokio-docs
    note: "tokio::select! makrosi hujjati (Cancellation safety, Fairness, biased, Runtime characteristics bo'limlari), tokio::time::timeout va AsyncReadExt metodlarining Cancel safety bo'limlari"
  - id: tokio-tutorial
    note: "Select bo'limi: select! sintaksisi, bekor qilish (drop) va cancellation haqida"
  - id: async-book
    note: "Cancellation (part-reference): drop = cancel, faqat await nuqtalarida, cancellation safety ta'rifi"
quiz:
  - q: "`tokio::select!` ikkita branch'ni kutyapti. Birinchisi tugadi. Ikkinchi branch'ning future'iga nima bo'ladi?"
    options:
      - "U fonda ishlashda davom etadi, natijasi esa tashlab yuboriladi"
      - "U muzlatib qo'yiladi va keyingi `select!` chaqiruvida davom etadi"
      - "U drop qilinadi, to'xtagan await'dan keyin davom etmaydi"
      - "`select!` uni alohida task'ga spawn qilib, oxirigacha yetkazadi"
    answer: 2
    explain: "select! hamma branch'ni bitta task ichida bir vaqtda poll qiladi. Birinchi tugaganda qolganlari drop qilinadi: ularning lokal o'zgaruvchilarining Drop'i ishlaydi, lekin to'xtagan `.await`dan keyingi kod hech qachon bajarilmaydi. Fonda davom etish faqat `tokio::spawn` qilingan task'larda bo'ladi."
  - q: "`timeout(Duration::from_secs(1), socket.write_all(&katta_xabar)).await` `Err(Elapsed)` qaytardi. Socket haqida nima aytish mumkin?"
    options:
      - "Hech narsa yozilmagan: `write_all` atomik, yo hammasi, yo hech narsa"
      - "Xabar to'liq yozilgan, faqat qabul qilganlik tasdig'i kechikib qolgan"
      - "Noma'lum qismi yozilgan bo'lishi mumkin: socket'ga ishonib bo'lmaydi"
      - "Qolgan qismi buferda saqlanib, tokio uni keyingi yozishda o'zi yuboradi"
    answer: 2
    explain: "timeout elapsed bo'lganda ichki future drop qilinadi. write_all tsiklda ko'p marta yozadi, drop paytida bir qismi allaqachon socket'ga ketgan bo'lishi mumkin. Hujjat write_all'ni cancel-safe emas deb belgilaydi. Odatda bunday socket yopiladi va ulanish qayta ochiladi."
  - q: |
      Bu tsiklda heartbeat qachon chop etiladi?

      ```rust
      loop {
          tokio::select! {
              Some(x) = rx.recv() => println!("xabar {x}"),
              _ = sleep(Duration::from_millis(100)) => println!("heartbeat"),
          }
      }
      ```
      Xabarlar har 40 ms da keladi.
    options:
      - "Har 100 ms'da: `sleep` xabarlardan mustaqil ravishda sanab boradi"
      - "Xabarlar kelib turguncha chiqmaydi: `sleep` har safar yangilanadi"
      - "Faqat birinchi xabardan oldin, keyin `sleep` branch'i o'chib qoladi"
      - "Kompilyatsiya bo'lmaydi: `select!` ichida `sleep` ishlatib bo'lmaydi"
    answer: 1
    explain: "`sleep(...)` ifodasi select! har ishga tushganda qayta baholanadi. Xabar kelsa, rx.recv() branch'i yutadi, sleep future'i drop bo'ladi va keyingi aylanishda yangisi yaratiladi. 40 ms < 100 ms bo'lgani uchun u hech qachon tugamaydi. Yechim: `interval` yoki pin qilingan sleep'ni tsikldan tashqarida saqlash."
  - q: "`select!` tsiklida `read_exact` ni ishlatish nega xavfli?"
    options:
      - "Boshqa branch yutib chiqsa, `read_exact` drop paytida panic qiladi"
      - "Boshqa branch yutsa, qisman o'qilgan baytlar yo'qoladi: cancel-safe emas"
      - "`read_exact` `select!` ichida faqat `current_thread` runtime'da ishlaydi"
      - "`read_exact` future'i Send emas, `select!` esa Send future talab qiladi"
    answer: 1
    explain: "read_exact buferni to'ldirish uchun bir necha marta o'qishi mumkin. Bekor qilinsa, qisman o'qilgan baytlar future ichida qoladi va u bilan yo'qoladi. Hujjatda read va read_buf cancel-safe, read_exact, read_to_end va write_all esa yo'q. Yechim: bufer holatini future'dan tashqarida saqlash."
  - q: "`let mut ish = async { ... }; tokio::select! { v = &mut ish => ..., _ = sleep(..) => ... }` nega E0277 beradi va tuzatish nima?"
    options:
      - "`async` blok Unpin emas: uni `tokio::pin!` bilan pin qilish kerak bo'ladi"
      - "`sleep` va async blok bir xil `Output` tipida bo'lishi kerak"
      - "`ish` Send emas, uni `Arc` ichiga o'rab `select!` ga berish kerak"
      - "`select!` da `&mut` taqiqlangan, future'ni qiymat bilan bering"
    answer: 0
    explain: "Future'ni `&mut ish` bilan qayta-qayta poll qilish uchun `&mut F: Future` bo'lishi kerak, bu esa `F: Unpin` talab qiladi. async blok va async fn'dan chiqqan future'lar o'z ichiga reference olishi mumkin, shuning uchun Unpin emas (64-dars). `pin!` future'ni stack'da joyidan qimirlamaydigan qiladi. `&mut` ishlatish taqiqlanmagan: tsikl davomida bitta future'ni davom ettirishning to'g'ri yo'li shu."
  - q: "Quyidagi holatlardan qaysi birida `timeout` ni ichki future bekor qilinishi xavfli bo'lgan operatsiyaga qo'llash eng katta moliyaviy xavf tug'diradi?"
    options:
      - "Keshdan qiymat o'qib, natijani kutib turish"
      - "`mpsc::Receiver::recv` orqali yangi xabar kutish"
      - "Mijozdan navbatdagi ping kelishini kutish"
      - "To'lovga \"pul yechish\" so'rovi javobini kutish"
    answer: 3
    explain: "Elapsed bo'lganda ichki future drop bo'ladi, lekin so'rov allaqachon tashqi tizimga yetgan va bajarilgan bo'lishi mumkin: timeout natijasini 'amal bajarilmadi' deb o'qib bo'lmaydi. Bunday amallar idempotency key bilan qayta so'ralishi va holat alohida tekshirilishi kerak. Qolgan uch operatsiya bekor qilinsa yo'qotadigan ma'lumot yo'q (recv cancel-safe)."
task:
  title: "Cancel-safe kadr o'quvchi"
  prompt: |
    `kadr_oqi` funksiyasi 1 baytlik uzunlik va shuncha baytli ma'lumotdan iborat kadrni o'qiydi. Kod `select!` tsiklida ishlatiladi: har 40 ms da "tick" chop etiladi. Yozuvchi sarlavhani yuboradi, 100 ms'dan keyin ma'lumotni yuboradi.

    Kod kompilyatsiya bo'ladi, lekin xabar hech qachon o'qilmaydi (`xabar hech qachon to'liq o'qilmadi` chiqadi): birinchi tick `kadr_oqi` future'ini drop qiladi va o'qilgan uzunlik baytini yo'qotadi, keyingi aylanishlar ma'lumot baytlarini uzunlik deb o'qiydi.

    Bu holatni tuzating, lekin `pin!` bilan future'ni tsikldan tashqarida saqlamasdan: yarim o'qilgan baytlarni future'dan tashqarida, `KadrOquvchi` struct'ida saqlang. `keyingi` metodi faqat cancel-safe `read_buf` ni kutsin. Kutilgan chiqish: ikkita `tick` qatori, so'ng `kadr: Ok(Some("salom"))`.
  lang: rust
  starter: |
    use std::time::Duration;
    use tokio::io::{AsyncReadExt, AsyncWriteExt, DuplexStream, duplex};
    use tokio::time::sleep;

    /// Kadr: 1 bayt uzunlik, so'ng shuncha bayt ma'lumot.
    async fn kadr_oqi(stream: &mut DuplexStream) -> std::io::Result<String> {
        let uzunlik = stream.read_u8().await? as usize;
        let mut ma_lumot = vec![0u8; uzunlik];
        stream.read_exact(&mut ma_lumot).await?;
        Ok(String::from_utf8_lossy(&ma_lumot).into_owned())
    }

    #[tokio::main]
    async fn main() {
        let (mut yozuvchi, mut oquvchi) = duplex(64);

        tokio::spawn(async move {
            yozuvchi.write_all(&[5]).await.unwrap();
            sleep(Duration::from_millis(100)).await;
            yozuvchi.write_all(b"salom").await.unwrap();
            sleep(Duration::from_millis(500)).await;
        });

        for urinish in 1..=5 {
            tokio::select! {
                natija = kadr_oqi(&mut oquvchi) => {
                    println!("kadr: {natija:?}");
                    return;
                }
                _ = sleep(Duration::from_millis(40)) => {
                    println!("{urinish}-tick: kadr hali tayyor emas");
                }
            }
        }
        println!("xabar hech qachon to'liq o'qilmadi");
    }
  solution: |
    use std::time::Duration;
    use tokio::io::{AsyncReadExt, AsyncWriteExt, DuplexStream, duplex};
    use tokio::time::sleep;

    /// Kadr o'quvchi: yarim o'qilgan baytlar future'da emas, shu struct'da turadi.
    struct KadrOquvchi {
        bufer: Vec<u8>,
    }

    impl KadrOquvchi {
        fn new() -> Self {
            KadrOquvchi { bufer: Vec::new() }
        }

        /// Cancel-safe: faqat `read_buf` kutadi, u bekor qilinsa bufer saqlanadi.
        async fn keyingi(&mut self, stream: &mut DuplexStream) -> std::io::Result<Option<String>> {
            loop {
                if let Some(&uzunlik) = self.bufer.first() {
                    let uzunlik = uzunlik as usize;
                    if self.bufer.len() > uzunlik {
                        let ma_lumot: Vec<u8> = self.bufer.drain(..=uzunlik).skip(1).collect();
                        return Ok(Some(String::from_utf8_lossy(&ma_lumot).into_owned()));
                    }
                }
                if stream.read_buf(&mut self.bufer).await? == 0 {
                    return Ok(None);
                }
            }
        }
    }

    #[tokio::main]
    async fn main() {
        let (mut yozuvchi, mut oquvchi) = duplex(64);

        tokio::spawn(async move {
            yozuvchi.write_all(&[5]).await.unwrap();
            sleep(Duration::from_millis(100)).await;
            yozuvchi.write_all(b"salom").await.unwrap();
            sleep(Duration::from_millis(500)).await;
        });

        let mut kadrlar = KadrOquvchi::new();
        for urinish in 1..=5 {
            tokio::select! {
                natija = kadrlar.keyingi(&mut oquvchi) => {
                    println!("kadr: {natija:?}");
                    assert_eq!(natija.unwrap().as_deref(), Some("salom"));
                    return;
                }
                _ = sleep(Duration::from_millis(40)) => {
                    println!("{urinish}-tick: kadr hali tayyor emas");
                }
            }
        }
        panic!("xabar hech qachon to'liq o'qilmadi");
    }
  solutionNotes: |
    - Muammoning ildizi: holat (o'qilgan bayt) future ichida yashaydi. `select!` boshqa branch yutsa future drop bo'ladi va holat ham ketadi. Cancel-safe qilishning umumiy usuli: holatni future'dan tashqariga (bu yerda `KadrOquvchi::bufer`) chiqarish.
    - `keyingi` faqat `read_buf` ni kutadi. `read_buf` cancel-safe: bekor qilinsa hech bir bayt yo'qolmaydi, chunki o'qilgan baytlar bufer'ga yozilgandan keyin future tugaydi. Bufer `&mut self` orqali tashqarida turadi.
    - Tsikl har aylanishda `keyingi` future'ini yangidan yaratadi, lekin u o'sha bufer bilan ishlaydi: to'liq kadr to'planmagan bo'lsa, `read_buf` yana kutadi.
    - `read_buf` `0` qaytarsa, stream yopilgan: yarim kadr qolgan bo'lsa ham `None` qaytariladi (haqiqiy protokolda bu xatoga aylantirilishi mumkin).
    - Alternativa: `tokio::pin!` bilan future'ni tsikldan tashqarida bir marta yaratish (darsdagi `pin!` misoli). U kichik tuzatish, lekin shu future select! tashqarisida boshqa ish qilolmaydi; struct yondashuvi esa tsikl tuzilmasidan mustaqil.
  checklist:
    - "Chiqish: 1-tick, 2-tick, keyin `kadr: Ok(Some(\"salom\"))`"
    - "Yarim o'qilgan baytlar `KadrOquvchi` struct'ida saqlanadi"
    - "`keyingi` ichida `read_u8`/`read_exact` o'rniga faqat `read_buf` ishlatiladi"
    - "Tsikl tuzilmasi (har aylanishda `select!`) o'zgarmagan, future `pin!` bilan saqlanmagan"
---

## Muammo

Servis ichida ko'pincha ikki narsadan birini kutish kerak: javob yoki timeout, yangi xabar yoki to'xtatish signali, ikkita replikadan qaysi biri tezroq javob beradi. Bu "poyga" (race): birinchi tugagani yutadi, qolganlari esa kerak emas.

Bu yerda Rust'ning o'ziga xos qoidasi chiqadi: bekor qilish future'ni drop qilish orqali bo'ladi. Boshqa tillarda bekor qilish odatda ochiq mexanizm: JavaScript'da `AbortController`, Go'da `context.Context`, ular "iltimos, to'xta" deb so'raydi va ish o'zi to'xtaydigan joyni tanlaydi. Rust'da esa future shunchaki tashlab yuboriladi, qayerda to'xtagan bo'lsa shu yerda. Ya'ni kutayotgan `.await` nuqtasidan keyingi kod hech qachon bajarilmaydi. Bu qulay (qo'shimcha kod kerak emas), lekin xavfli: agar future yarim ishni bajargan bo'lsa (yarim o'qilgan paket, yarim yozilgan xabar), yarimta qoladi.

Shu xavfning nomi cancellation safety. Uni bilmasangiz, kod testlarda ishlaydi, yuk ostida esa ma'lumot yo'qotadi yoki heartbeat to'xtaydi. Bu dars `select!` va `timeout` ning ishlashini, bekor qilish qayerda yuz berishini va xavfsiz bo'lmagan holatlarni qanday tanishni o'rgatadi.

## Asosiy g'oya

### select!: birinchisi yutadi

`tokio::select!` bir nechta async ifodani bir vaqtda kutadi, birinchisi tugaganda uning handler'ini bajaradi va qolganlarini bekor qiladi. Hujjat muhim tafsilotlarni beradi:

- Hamma branch'lar **joriy task** ichida poll qilinadi: ular concurrent, lekin parallel emas. Biri thread'ni bloklasa, qolganlari ishlay olmaydi. Parallel kerak bo'lsa, har birini `spawn` qilib, `JoinHandle`ni select!ga bering.
- Branch sintaksisi: `pattern = future, if shart => handler`. Pattern mos kelmasa (masalan `Some(x) = rx.recv()` va natija `None`), branch o'chiriladi va select! qolganlarini kutadi. Hamma branch o'chsa va `else` bo'lmasa, select! panic qiladi.
- Default holatda select! har chaqirilganda branch'larni tasodifiy tartibda poll qiladi (fairness). `biased;` yozilsa, tartib yuqoridan pastga: bu faqat tartib muhim bo'lganda va fairness'ni o'zingiz ta'minlay olganda. Hujjat misoli: stream cheksiz tez xabar bersa, shutdown branch'ini yuqorida tutish kerak, aks holda u hech qachon poll qilinmasligi mumkin.

```mermaid
flowchart TB
    S["select!"] --> A["branch A: future A poll"]
    S --> B["branch B: future B poll"]
    A -->|"tugadi"| H["A handler bajariladi"]
    H --> D["B future drop qilinadi"]
    B -->|"tugadi"| H2["B handler bajariladi"]
    H2 --> D2["A future drop qilinadi"]
```

Quyidagi dastur nimani yutqazuvchi branch'ga qilishini ko'rsatadi: `Iz` guard Drop'da xabar chop etadi.

```rust run
use std::time::Duration;
use tokio::time::sleep;

struct Iz(&'static str);

impl Drop for Iz {
    fn drop(&mut self) {
        println!("  {}: Drop ishladi", self.0);
    }
}

async fn sekin(nom: &'static str, ms: u64) -> &'static str {
    let _iz = Iz(nom);
    sleep(Duration::from_millis(ms)).await;
    println!("  {nom} tugadi");
    nom
}

#[tokio::main]
async fn main() {
    println!("select! boshlandi");
    let golib = tokio::select! {
        v = sekin("baza", 200) => v,
        v = sekin("kesh", 20) => v,
    };
    println!("golib: {golib}");
}
```

```text
select! boshlandi
  kesh tugadi
  kesh: Drop ishladi
  baza: Drop ishladi
golib: kesh
```

`kesh` 20 ms'da tugadi, `baza` 200 ms kutishi kerak edi. `baza tugadi` hech qachon chop etilmadi: future o'zining `sleep(...).await` nuqtasida to'xtab, drop qilindi. Lekin Drop ishladi (`baza: Drop ishladi`): bekor qilish RAII bilan mos, lokal resurslar (lock guard, fayl, bufer) to'g'ri bo'shatiladi. `kesh`ning Drop'i esa oddiy tugash natijasida ishladi.

### timeout

`tokio::time::timeout(muddat, future)` select!ning kichik hamkori: future berilgan vaqtda tugasa `Ok(natija)`, aks holda future'ni drop qilib `Err(Elapsed)` qaytaradi.

```rust run
use std::time::Duration;
use tokio::time::{sleep, timeout};

async fn tashqi_api(kechikish_ms: u64) -> &'static str {
    sleep(Duration::from_millis(kechikish_ms)).await;
    "javob keldi"
}

#[tokio::main]
async fn main() {
    let tez = timeout(Duration::from_millis(200), tashqi_api(10)).await;
    println!("tez API: {tez:?}");

    let sekin = timeout(Duration::from_millis(50), tashqi_api(500)).await;
    println!("sekin API: {sekin:?}");
    if let Err(xato) = sekin {
        println!("xato matni: {xato}");
    }
}
```

```text
tez API: Ok("javob keldi")
sekin API: Err(Elapsed(()))
xato matni: deadline has elapsed
```

`Elapsed`ning matni `deadline has elapsed`. Esda tuting: timeout bekor qilingan future'ni davom ettirmaydi. `Err(Elapsed)` "amal bajarilmadi" degani emas, "natijani kutishdan voz kechdik" degani.

### Qayerda bekor qilinadi: faqat await nuqtalarida

58-darsda ko'rdik: future poll qilinganda to'xtash nuqtalari faqat `.await`lar. Drop qilish ham shu yerlarda bo'ladi: future `Pending` holatda turganda. Yo'l-yo'riq: `.await`lar orasidagi kod "atomik" (uni hech narsa bo'lib tashlamaydi), lekin bir nechta `.await` ketma-ketligi atomik emas.

Shu sababli cancellation safety hujjatdagi ta'rifi: tugamagan future'ni drop qilib, qayta yaratish no-op bo'lishi kerak. Ya'ni agar select! tsiklida future yutqazib drop bo'lsa va keyingi aylanishda yangidan yaratilsa, hech narsa yo'qolmasligi shart.

## Chuqurroq: cancellation safety amalda

### Xavfsiz va xavfsiz bo'lmagan operatsiyalar

Tokio hujjati select! sahifasida ro'yxat beradi (ro'yxat to'liq emas). Cancel-safe: `mpsc::Receiver::recv`, `broadcast::Receiver::recv`, `watch::Receiver::changed`, `TcpListener::accept`, `AsyncReadExt::read` va `read_buf`, `AsyncWriteExt::write` va `write_buf`, `StreamExt::next`. Cancel-safe emas va ma'lumot yo'qotishi mumkin: `read_exact`, `read_to_end`, `read_to_string`, `write_all`. Yana bir guruh, navbat (fairness) tufayli bekor qilinganda joyingizni yo'qotadi: `Mutex::lock`, `RwLock::read/write`, `Semaphore::acquire`, `Notify::notified`. Bu oxirgi guruhda ma'lumot yo'qolmaydi, lekin navbatga qaytib, orqaga turasiz.

O'z funksiyangiz uchun qoida hujjatda: `.await`larning joylashuvini qarang. Funksiya `.await`da to'xtab, qaytadan boshlansa ham to'g'ri ishlasa, u cancel-safe.

### Yo'qolgan bayt: nosoz tsikl

Quyidagi dastur kadrni (1 bayt uzunlik + ma'lumot) o'qiydi. Yozuvchi sarlavhani yuboradi, 100 ms'dan keyin ma'lumotni. O'quvchi esa tsiklda har 40 ms da "tick" qilishi kerak. `kadr_oqi` ikki `.await` dan iborat: `read_u8` va `read_exact`.

```rust run
use std::time::Duration;
use tokio::io::{AsyncReadExt, AsyncWriteExt, DuplexStream, duplex};
use tokio::time::sleep;

/// Kadr: 1 bayt uzunlik, so'ng shuncha bayt ma'lumot.
async fn kadr_oqi(stream: &mut DuplexStream) -> std::io::Result<String> {
    let uzunlik = stream.read_u8().await? as usize;
    let mut ma_lumot = vec![0u8; uzunlik];
    stream.read_exact(&mut ma_lumot).await?;
    Ok(String::from_utf8_lossy(&ma_lumot).into_owned())
}

#[tokio::main]
async fn main() {
    let (mut yozuvchi, mut oquvchi) = duplex(64);

    tokio::spawn(async move {
        yozuvchi.write_all(&[5]).await.unwrap(); // sarlavha
        sleep(Duration::from_millis(100)).await;
        yozuvchi.write_all(b"salom").await.unwrap(); // ma'lumot
        sleep(Duration::from_millis(500)).await;
    });

    for urinish in 1..=5 {
        tokio::select! {
            natija = kadr_oqi(&mut oquvchi) => {
                println!("kadr: {natija:?}");
                return;
            }
            _ = sleep(Duration::from_millis(40)) => {
                println!("{urinish}-tick: kadr hali tayyor emas");
            }
        }
    }
    println!("xabar hech qachon to'liq o'qilmadi");
}
```

```text
1-tick: kadr hali tayyor emas
2-tick: kadr hali tayyor emas
3-tick: kadr hali tayyor emas
4-tick: kadr hali tayyor emas
5-tick: kadr hali tayyor emas
xabar hech qachon to'liq o'qilmadi
```

Nima yuz berdi: birinchi aylanishda `kadr_oqi` sarlavhani (5) o'qidi va `read_exact`da ma'lumotni kutib turdi. 40 ms'da `sleep` yutdi, `kadr_oqi` drop qilindi va `5` yo'qoldi. Keyingi aylanishda yangi `kadr_oqi` ma'lumotning birinchi baytini (`'s'` = 115) uzunlik deb o'qidi va 115 bayt kutib qoldi. Xabar hech qachon chiqmaydi, xato ham yo'q, faqat sukut. Bu aynan "future ichida saqlanadigan holat bekor qilishda yo'qoladi" muammosi.

Birinchi yechim: future'ni tsikldan tashqarida bir marta yaratib, uni `&mut` bilan poll qilish. Shunda select! uni drop qilmaydi, faqat poll'ni to'xtatadi.

```rust run
use std::pin::pin;
use std::time::Duration;
use tokio::io::{AsyncReadExt, AsyncWriteExt, DuplexStream, duplex};
use tokio::time::sleep;

/// Kadr: 1 bayt uzunlik, so'ng shuncha bayt ma'lumot.
async fn kadr_oqi(stream: &mut DuplexStream) -> std::io::Result<String> {
    let uzunlik = stream.read_u8().await? as usize;
    let mut ma_lumot = vec![0u8; uzunlik];
    stream.read_exact(&mut ma_lumot).await?;
    Ok(String::from_utf8_lossy(&ma_lumot).into_owned())
}

#[tokio::main]
async fn main() {
    let (mut yozuvchi, mut oquvchi) = duplex(64);

    tokio::spawn(async move {
        yozuvchi.write_all(&[5]).await.unwrap();
        sleep(Duration::from_millis(100)).await;
        yozuvchi.write_all(b"salom").await.unwrap();
        sleep(Duration::from_millis(500)).await;
    });

    // Future bir marta yaratiladi va tsikl davomida shu holatda davom etadi
    let mut kadr = pin!(kadr_oqi(&mut oquvchi));
    for urinish in 1..=5 {
        tokio::select! {
            natija = &mut kadr => {
                println!("kadr: {natija:?}");
                return;
            }
            _ = sleep(Duration::from_millis(40)) => {
                println!("{urinish}-tick: kadr hali tayyor emas");
            }
        }
    }
    println!("xabar hech qachon to'liq o'qilmadi");
}
```

```text
1-tick: kadr hali tayyor emas
2-tick: kadr hali tayyor emas
kadr: Ok("salom")
```

Bu ishladi: ikkita tick, keyin kadr. `pin!` future'ni stack'da qimirlamaydigan qiladi, sababi 64-darsda. Bu yerda eslab qolish kerak bo'lgani: `&mut fut` bilan poll qilish `Unpin` talab qiladi va `async` blok bunday emas. `pin!`siz kod kompilyatsiya bo'lmaydi:

```rust
use std::time::Duration;
use tokio::time::sleep;

#[tokio::main]
async fn main() {
    let mut ish = async {
        sleep(Duration::from_millis(30)).await;
        42
    };

    tokio::select! {
        qiymat = &mut ish => println!("ish tugadi: {qiymat}"),
        _ = sleep(Duration::from_millis(100)) => println!("timeout"),
    }
}
```

```text
error[E0277]: `&mut {async block@src/main.rs:6:19: 6:24}` is not a future
  --> src/main.rs:11:5
   |
11 | /     tokio::select! {
12 | |         qiymat = &mut ish => println!("ish tugadi: {qiymat}"),
13 | |         _ = sleep(Duration::from_millis(100)) => println!("timeout"),
14 | |     }
   | |     ^
   | |     |
   | |_____`&mut {async block@src/main.rs:6:19: 6:24}` is not a future
   |       required by a bound introduced by this call
   |
   = help: the trait `Unpin` is not implemented for `{async block@src/main.rs:6:19: 6:24}`
   = note: &mut {async block@src/main.rs:6:19: 6:24} must be a future or must implement `IntoFuture` to be awaited
   = note: required for `&mut {async block@src/main.rs:6:19: 6:24}` to implement `Future`
   = note: required for `&mut {async block@src/main.rs:6:19: 6:24}` to implement `IntoFuture`
   = note: this error originates in the macro `$crate::select` which comes from the expansion of the macro `tokio::select` (in Nightly builds, run with -Z macro-backtrace for more info)

For more information about this error, try `rustc --explain E0277`.
```

(Compiler xatoni ikki marta chiqaradi, biz birinchisini ko'rsatdik.) Xato "`&mut {async block}` is not a future" deydi va asl sababni `help`da beradi: `Unpin` implement qilinmagan. Tuzatish `tokio::pin!(ish)` yoki `std::pin::pin!`:

```rust run
use std::time::Duration;
use tokio::time::sleep;

#[tokio::main]
async fn main() {
    let ish = async {
        sleep(Duration::from_millis(30)).await;
        42
    };
    tokio::pin!(ish);

    tokio::select! {
        qiymat = &mut ish => println!("ish tugadi: {qiymat}"),
        _ = sleep(Duration::from_millis(100)) => println!("timeout"),
    }
}
```

```text
ish tugadi: 42
```

Ikkinchi yechim (topshiriq): holatni future'dan tashqariga, `KadrOquvchi` struct'iga chiqarish. U universalroq, chunki cancel-safe operatsiyaning o'zi bo'ladi va uni tsiklning ixtiyoriy joyida qayta yaratish mumkin.

### Heartbeat nega ishlamayapti

Ikkinchi klassik xato: har aylanishda yangi `sleep` yaratish.

```rust run
use std::time::Duration;
use tokio::sync::mpsc;
use tokio::time::sleep;

#[tokio::main]
async fn main() {
    let (tx, mut rx) = mpsc::channel::<u32>(8);
    tokio::spawn(async move {
        for n in 1..=5 {
            tx.send(n).await.unwrap();
            if n < 5 {
                sleep(Duration::from_millis(40)).await;
            }
        }
    });

    loop {
        tokio::select! {
            xabar = rx.recv() => match xabar {
                Some(n) => println!("xabar {n}"),
                None => break,
            },
            // XATO: har aylanishda yangi sleep, xabar kelsa timer noldan boshlanadi
            _ = sleep(Duration::from_millis(100)) => println!("heartbeat"),
        }
    }
}
```

```text
xabar 1
xabar 2
xabar 3
xabar 4
xabar 5
```

Xabarlar har 40 ms da keladi, `sleep` esa 100 ms. Xabar kelganda select! tugaydi, `sleep` drop bo'ladi va keyingi aylanishda yangisi noldan boshlanadi. Heartbeat chiqmaydi. Bu kod "sukunatni aniqlash" (idle timeout) uchun to'g'ri, lekin davriy heartbeat uchun noto'g'ri. Davriy ish uchun `interval` kerak: holat (keyingi tick vaqti) select!dan tashqarida yashaydi, va `tick()` cancel-safe.

```rust run
use std::time::Duration;
use tokio::sync::mpsc;
use tokio::time::{Instant, interval_at, sleep};

#[tokio::main]
async fn main() {
    let (tx, mut rx) = mpsc::channel::<u32>(8);
    tokio::spawn(async move {
        for n in 1..=5 {
            tx.send(n).await.unwrap();
            if n < 5 {
                sleep(Duration::from_millis(40)).await;
            }
        }
    });

    // interval holati select! tashqarisida yashaydi va aylanishlar orasida saqlanadi
    let davr = Duration::from_millis(100);
    let mut heartbeat = interval_at(Instant::now() + davr, davr);
    loop {
        tokio::select! {
            xabar = rx.recv() => match xabar {
                Some(n) => println!("xabar {n}"),
                None => break,
            },
            _ = heartbeat.tick() => println!("heartbeat"),
        }
    }
}
```

```text
xabar 1
xabar 2
xabar 3
heartbeat
xabar 4
xabar 5
```

Heartbeat 100 ms'da (3-xabar bilan 4-xabar orasida) chiqdi. `interval_at(Instant::now() + davr, davr)` birinchi tick'ni davr o'tgach beradi (`interval` esa birinchi tick'ni darhol beradi).

## Misol: xabarlar va to'xtatish signali

Servisning odatiy tsikli: xabarlarni qayta ishlab, to'xtatish signalini kutish. `mpsc::Receiver::recv` va `oneshot::Receiver` ikkalasi cancel-safe, shuning uchun bu select! xavfsiz.

```rust run
use std::time::Duration;
use tokio::sync::{mpsc, oneshot};
use tokio::time::sleep;

#[tokio::main]
async fn main() {
    let (tx, mut rx) = mpsc::channel::<u32>(8);
    let (stop_tx, mut stop_rx) = oneshot::channel::<()>();

    tokio::spawn(async move {
        for nuqta in 1..=3 {
            tx.send(nuqta).await.unwrap();
            sleep(Duration::from_millis(10)).await;
        }
        sleep(Duration::from_millis(60)).await;
        let _ = stop_tx.send(());
        // tx shu yerda drop bo'ladi, lekin stop signali oldinroq keladi
        sleep(Duration::from_millis(500)).await;
    });

    let mut qabul = 0;
    loop {
        tokio::select! {
            Some(nuqta) = rx.recv() => {
                qabul += 1;
                println!("nuqta #{nuqta} qayta ishlandi");
            }
            _ = &mut stop_rx => {
                println!("to'xtatish signali keldi");
                break;
            }
        }
    }
    println!("jami qabul qilingan: {qabul}");
}
```

```text
nuqta #1 qayta ishlandi
nuqta #2 qayta ishlandi
nuqta #3 qayta ishlandi
to'xtatish signali keldi
jami qabul qilingan: 3
```

`Some(nuqta) = rx.recv()` pattern'i `None` (kanal yopilgan) holatda branch'ni o'chiradi: tsiklda hamma branch o'chsa, select! panic qiladi, shuning uchun real kodda `else` branch yoki `None`ni alohida qayta ishlash kerak. `&mut stop_rx` bilan oneshot'ni tsikl bo'yicha qayta-qayta poll qilyapmiz: oneshot Unpin, shuning uchun pin shart emas. To'xtatish signalini `biased;` bilan birinchi qatorga qo'yish ham mumkin, chunki ma'lumotlar oqimi tez bo'lsa, tasodifiy tartib ham bir necha aylanish kechiktirishi mumkin.

## Qachon qo'llamaslik kerak

- **Cancel-safe bo'lmagan operatsiyani select! tsiklida to'g'ridan-to'g'ri ishlatish.** `read_exact`, `write_all` va ko'p `await`dan iborat o'z funksiyalaringiz shu qatorda. Holatni tashqariga chiqaring yoki operatsiyani alohida task'ga bering va natijani kanal orqali oling.
- **Yon ta'sirli amalni timeout bilan o'rash.** `timeout(.., tolov_yech(..))` `Elapsed` qaytarsa, to'lov yechilgan bo'lishi mumkin. Moliyaviy amallarda idempotency key bilan qayta so'rash va holatni alohida tekshirish kerak, `timeout` natijasi "bajarilmadi" degani emas.
- **Murakkab select! tsikllari.** Beshta branch, preconditionlar va `biased` aralashsa, xatti-harakatni tushunish qiyin. Odatda har manbani alohida task'ga bo'lib, kanal orqali ulash oddiyroq.
- **Parallellik kerak bo'lganda select!.** Branch'lar bitta thread'da ketma-ket poll qilinadi: og'ir hisob branch'ni qotirib qo'yadi (66-dars).
- **Async cleanup'ni Drop'ga ishonish.** `Drop` sinxron: unda `.await` yozib bo'lmaydi. Bekor qilishda async tozalash (xabar yuborish, tranzaksiyani yopish) kerak bo'lsa, ochiq `shutdown` yo'li (signal kanali) bo'lishi kerak.

## Boshqa tillar bilan: Promise.race va Go select

JavaScript'da `Promise.race([a, b])` birinchi tugagan natijani qaytaradi, lekin yutqazganlar bekor qilinmaydi: ular davom etadi va resurslarni ishlatadi. Bekor qilish `AbortController` bilan ochiq amalga oshiriladi. Rust'da yutqazgan branch avtomatik drop qilinadi: bu qulay, lekin cancellation safety tushunchasini tug'diradi, JavaScript'da esa u ma'nosiz.

Go'da `select` kanallar ustida ishlaydi: `case` ning kanal operatsiyasi aniq bitta marta bajariladi, yutqazganlari hech narsa yo'qotmaydi. Bekor qilish `context.Context` orqali kooperativ: funksiya `ctx.Done()`ni tekshirib, o'zi to'xtaydi va tozalaydi. Rust'da bu uslub ham mumkin (tokio-util `CancellationToken`), lekin standart xatti-harakat "drop". Natijada Rust kodida to'xtash nuqtalari `.await`lar bilan cheklangan va oldindan ko'rinadi, ammo har `.await` "bu yerda bekor qilinsa nima bo'ladi" savolini tug'diradi.

## Xulosa

- `select!` bir nechta future'ni joriy task ichida bir vaqtda poll qiladi, birinchi tugagani yutadi va qolganlarini drop qiladi; `timeout` shu g'oyaning kichik shakli (`Err(Elapsed)`).
- Rust'da bekor qilish future'ni drop qilish va faqat `.await` nuqtalarida yuz beradi; lokal resurslarning `Drop`i ishlaydi, lekin to'xtagan joydan keyingi kod bajarilmaydi.
- Cancellation safety: tugamagan future'ni drop qilib qayta yaratish no-op bo'lishi kerak. `read`, `recv`, `accept` xavfsiz; `read_exact`, `read_to_end`, `write_all` va ko'p `.await`li o'z funksiyalaringiz ko'pincha emas.
- Holat future ichida bo'lsa bekor qilishda yo'qoladi: yechim holatni tashqariga chiqarish yoki future'ni tsikldan tashqarida pin qilib saqlash (`&mut fut`, `Unpin` kerak).
- Har aylanishda yangi `sleep` yaratish timer'ni qayta boshlaydi; davriy ish uchun `interval` ishlating.
- `Err(Elapsed)` amal bajarilmaganini bildirmaydi; yon ta'sirli amallar (to'lov) uchun idempotentlik kerak.
