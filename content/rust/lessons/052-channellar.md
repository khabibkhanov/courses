---
n: 52
slug: channellar
title: "Channel'lar: mpsc, sync_channel va backpressure"
summary: "Thread'lar orasida xabar almashish: mpsc::channel va Sender/Receiver, send egalikni ko'chirishi, kanal yopilishi va rx.iter() tugashi, sync_channel bilan chegaralangan bufer va backpressure, try_recv/recv_timeout, worker pool va std kanallarining chegaralari."
duration: 45
sources:
  - id: rust-std
    note: "std::sync::mpsc modul hujjati: channel va sync_channel, Disconnection bo'limi, Sender/SyncSender/Receiver; std::sync::mpmc (unstable) holati"
  - id: rust-book
    note: "16-bob (Fearless Concurrency): xabar uzatish (message passing) bo'limi; 21-bob: Arc<Mutex<Receiver>> bilan worker pool g'oyasi"
  - id: atomics-book
    note: "1-bob (Basics of Rust Concurrency): thread'lar orasida ma'lumot almashish; 5-bob (Building Our Own Channels): kanal ichki tuzilishi"
quiz:
  - q: "`tx.send(reading)` chaqirilgandan keyin `reading.sensor` ni o'qimoqchisiz. Nima bo'ladi?"
    options:
      - "Ishlaydi: send qiymatning nusxasini yuboradi, asli sizda qoladi"
      - "Ishlaydi, lekin qabul qiluvchi o'zgartirsa, qiymat o'zgarib ko'rinadi"
      - "Kompilyatsiya xatosi E0382: send egalikni kanalga ko'chirib yuboradi"
      - "Runtime panic: yuborilgan qiymatga murojaat kanal tomonidan bloklanadi"
    answer: 2
    explain: "send(t: T) qiymatni egalik bilan oladi (move). Qabul qiluvchi thread uni olgach, yuboruvchi ishlata olmaydi: shu sababli kanal orqali uzatilgan ma'lumotda data race bo'lmaydi. Nusxa kerak bo'lsa, oldin clone() qiling."
  - q: "Kod: `let (tx, rx) = mpsc::channel(); for i in 0..3 { let tx = tx.clone(); thread::spawn(move || tx.send(i).unwrap()); } for v in rx { println!(\"{v}\"); }` Nima uchun dastur uch qiymatni chop etgach tugamaydi?"
    options:
      - "rx iteratori clone qilingan har bir tx'dan cheksiz qiymat kutadi"
      - "Asl `tx` main'da hali tirik: kanal yopilmaydi va rx xabar kutaveradi"
      - "Thread'lar join qilinmagani uchun kanal ularni hali ishlayapti deb biladi"
      - "`for` sikli Receiver bilan ishlamaydi, faqat `rx.iter()` tugay oladi"
    answer: 1
    explain: "Receiver iteratori barcha Sender'lar drop bo'lgandagina tugaydi. Clone'lar thread'larda drop bo'ladi, lekin asl tx main'da qoladi, shuning uchun `drop(tx)` kerak. Eng ko'p uchraydigan xato: asl yuboruvchini tashlashni unutish. Join esa bu holatda kerak emas, `for v in rx` ham ishlaydi (IntoIterator bor)."
  - q: "`mpsc::sync_channel(2)` da uchta `try_send` ketma-ket chaqirilsa (hech kim o'qimaydi) natija qanday?"
    options:
      - "Ok, Ok, Err(Full(qiymat)): bufer 2 ta xabarlik, uchinchisi qaytariladi"
      - "Ok, Ok, Ok: bufer to'lsa kanal o'zi kengayib, xabarni qabul qiladi"
      - "Ok, Ok, so'ng uchinchi chaqiruv joy bo'shaguncha thread'ni bloklaydi"
      - "Err, Err, Err: o'quvchi kutib turmagani uchun hech biri yozilmaydi"
    answer: 0
    explain: "sync_channel(n) n ta xabarlik bufer ajratadi. try_send hech qachon bloklamaydi: bufer to'la bo'lsa TrySendError::Full(qiymat) qaytaradi (qiymat yo'qolmaydi). Bloklaydigan variant send(), u bufer bo'shashini kutadi."
  - q: "Servisda tezkor producer va sekin consumer bor. Qaysi kanal turi xotira o'sishining oldini oladi va nega?"
    options:
      - "channel(): uning buferi to'lganda producer avtomatik ravishda to'xtab turadi"
      - "sync_channel(bound): bufer to'lsa producer bloklanadi (backpressure)"
      - "Ikkalasi bir xil: har qanday std kanali xotirani o'zi chegaralab boradi"
      - "Faqat Arc<Mutex<VecDeque>>: std kanallari producer'ni sekinlashtira olmaydi"
    answer: 1
    explain: "channel() cheksiz bufer: consumer orqada qolsa, navbat xotirani yeb ketadi. sync_channel chegaralangan bufer bilan producer'ni sekinlashtiradi (backpressure). Arc<Mutex<VecDeque>> ham mumkin, lekin kutish va uyg'otishni o'zingiz yozishingiz kerak (54-dars)."
  - q: "`rx.recv()` qachon `Err(RecvError)` qaytaradi?"
    options:
      - "Kanal ayni paytda bo'sh bo'lib, hali xabar yuborilmaganda"
      - "Belgilangan timeout tugab, shu vaqtda xabar kelmaganda"
      - "Yuborilgan qiymat tipi Receiver kutgan tipga mos kelmaganda"
      - "Barcha Sender'lar drop bo'lib, bufer bo'shaganda"
    answer: 3
    explain: "recv() bo'sh kanalda bloklanadi (Err emas). Faqat kanal yopilgan (hamma Sender tashlangan) va xabar qolmagan bo'lsagina Err(RecvError). Timeout recv_timeout()ga tegishli, tip kompilyatsiyada tekshiriladi. Shu xususiyat tufayli `for msg in rx` tabiiy tugaydi."
  - q: "Nima uchun std'dagi `Receiver<T>` ni bir nechta worker orasida bo'lishish uchun `Arc<Mutex<Receiver<T>>>` kerak?"
    options:
      - "Receiver Clone ham, Sync ham emas, shuning uchun ulashishga Mutex kerak"
      - "Receiver Send emas, Arc va Mutex uni thread'ga ko'chirishga imkon beradi"
      - "Mutex xabarlarni navbatga tizib, worker'larga tezroq yetkazib beradi"
      - "Arc har bir xabarni nusxalab, hamma worker'ga bittadan yetkazadi"
    answer: 0
    explain: "mpsc 'multi-producer, single-consumer': Sender clone qilinadi, Receiver yo'q va u Sync emas. Bir nechta worker bir xil navbatdan ish olishi uchun Receiver Mutex ichiga qo'yiladi. Receiver Send (bitta thread'ga ko'chirish mumkin), shuning uchun 'Send emas' noto'g'ri. Mutex xabarlarni tezlashtirmaydi."
task:
  title: "Chegaralangan kanal bilan pipeline: yuboruvchi sekinlashishi"
  prompt: |
    Starter kodida producer 100 ta GPS nuqtasini cheksiz `mpsc::channel` orqali consumer'ga yuboradi. Consumer sekin (har nuqtada ish bajaradi), shuning uchun producer tugagan paytda kanalda yuzlab xabar to'planib qoladi.

    Vazifa: kanalni chegaralangan `sync_channel(8)` ga almashtiring, shunda producer consumer'dan 8 tadan ortiq oldinga o'tolmasin. `process` funksiyasi (iste'molchi qismi) va `Point` tipini o'zgartirmang. `run` funksiyasi `(qayta_ishlangan_nuqtalar_soni, summa)` qaytarishi, producer thread to'g'ri tugashi (join) va consumer tsikli kanal yopilganda o'zi tugashi kerak. Natija o'zgarmasligi shart: 100 ta nuqta, summa 4950.
  lang: rust
  starter: |
    use std::sync::mpsc;
    use std::thread;

    struct Point {
        id: u32,
    }

    fn process(p: &Point) -> u32 {
        p.id
    }

    fn run() -> (usize, u32) {
        let (tx, rx) = mpsc::channel::<Point>();

        let producer = thread::spawn(move || {
            for id in 0..100 {
                tx.send(Point { id }).unwrap();
            }
        });

        let mut count = 0;
        let mut sum = 0;
        for p in rx {
            count += 1;
            sum += process(&p);
        }
        producer.join().unwrap();
        (count, sum)
    }

    fn main() {
        println!("{:?}", run());
    }

    #[cfg(test)]
    mod tests {
        use super::*;

        #[test]
        fn processes_all_points() {
            assert_eq!(run(), (100, 4950));
        }
    }
  solution: |
    use std::sync::mpsc;
    use std::thread;

    struct Point {
        id: u32,
    }

    fn process(p: &Point) -> u32 {
        p.id
    }

    fn run() -> (usize, u32) {
        let (tx, rx) = mpsc::sync_channel::<Point>(8);

        let producer = thread::spawn(move || {
            for id in 0..100 {
                tx.send(Point { id }).unwrap();
            }
        });

        let mut count = 0;
        let mut sum = 0;
        for p in rx {
            count += 1;
            sum += process(&p);
        }
        producer.join().unwrap();
        (count, sum)
    }

    fn main() {
        println!("{:?}", run());
    }

    #[cfg(test)]
    mod tests {
        use super::*;

        #[test]
        fn processes_all_points() {
            assert_eq!(run(), (100, 4950));
        }

        #[test]
        fn buffer_is_bounded() {
            let (tx, _rx) = mpsc::sync_channel::<u32>(8);
            for i in 0..8 {
                assert!(tx.try_send(i).is_ok());
            }
            assert!(matches!(tx.try_send(8), Err(mpsc::TrySendError::Full(8))));
        }
    }
  solutionNotes: |
    - `sync_channel(8)` 8 ta xabarlik bufer ajratadi: to'lganda `send` consumer o'qib bo'shatguncha producer'ni bloklaydi. Shu orqali producer tezligi consumer tezligiga moslashadi (backpressure) va navbat 8 tadan oshmaydi.
    - Tip `SyncSender<Point>` bo'ladi, lekin `send`, `for p in rx` va `join` kodi o'zgarmaydi. Producer tugagach `tx` closure bilan birga drop bo'ladi, shuning uchun `for p in rx` tabiiy tugaydi.
    - Oxirgi test chegarani tekshiradi: to'qqizinchi `try_send` `Full(8)` qaytaradi va qiymat yo'qolmaydi.
    - Bound tanlash: juda kichik bo'lsa thread'lar tez-tez bir-birini kutadi, juda katta bo'lsa xotira va kechikish o'sadi. Real servisda qiymat o'lchov bilan tanlanadi.
  checklist:
    - "`mpsc::sync_channel` bilan bufer chegaralangan"
    - "Producer thread'i join qilinadi va consumer tsikli o'zi tugaydi"
    - "100 nuqta qayta ishlanadi, summa 4950"
    - "`process` va `Point` o'zgarmagan"
    - "Bufer chegarasi `try_send` bilan tekshirilgan"
---

## Muammo

51-darsda umumiy holatni `Arc<Mutex<T>>` bilan qurdik. U ishlaydi, lekin har thread bir xil ma'lumotga lock bilan tegadi, va lock tartibi, uzoq ushlab turish, deadlock kabi muammolar paydo bo'ladi (55-dars). Ko'p holatda thread'lar aslida holatni bo'lishmaydi, ular bir-biriga ish uzatadi: bir thread GPS nuqtasini o'qiydi, ikkinchisi tekshiradi, uchinchisi bazaga yozadi. Bunday modelda ma'lumot umumiy joyda turmaydi, balki bir thread'dan boshqasiga ko'chib o'tadi.

Go dunyosida mashhur shior bor: xotirani bo'lishib aloqa qilmang, aloqa qilib xotirani bo'lishing. Rust'ning std'dagi javobi `std::sync::mpsc`: multi-producer, single-consumer kanal. Uning kuchi ownership bilan birga ishlashida: `send` qiymatni egalik bilan kanalga ko'chiradi, shuning uchun yuboruvchi uni yo'qotadi va ikkala thread bir xil ma'lumotga tega olmaydi. Bu g'oyani 49-50 darslardagi qoidalar bilan birga ko'rsak, kanal orqali uzatilgan ma'lumotda data race tuzilish jihatidan mumkin emas.

Bu darsda uchta narsani o'rganamiz: kanal API'si va uning yopilish qoidalari (ko'pchilik shu yerda xato qiladi), chegaralangan kanal va backpressure (servisning xotirasini himoya qilish), va std kanalining chegaralari (worker pool uchun nima qilish kerak).

## Asosiy g'oya

### channel: yuboruvchi va qabul qiluvchi

`mpsc::channel()` ikkita uchni qaytaradi: `(Sender<T>, Receiver<T>)`. std hujjatiga ko'ra bu "asynchronous, infinitely buffered" kanal: `send` hech qachon bloklanmaydi, chunki bufer konseptual ravishda cheksiz.

- `Sender<T>` `Clone`: ko'p thread bir qabul qiluvchiga yubora oladi (multi-producer).
- `Receiver<T>` `Clone` emas: faqat bitta iste'molchi (single-consumer). Uni klon qilmoqchi bo'lsangiz, compiler E0599 beradi:

```rust
use std::sync::mpsc;
use std::thread;

fn main() {
    let (tx, rx) = mpsc::channel::<u32>();
    let rx2 = rx.clone();
    thread::spawn(move || {
        let _ = rx2.recv();
    });
    drop(tx);
    drop(rx);
}
```

Bu kod kompilyatsiya bo'lmaydi:

```text
error[E0599]: no method named `clone` found for struct `std::sync::mpsc::Receiver<T>` in the current scope
 --> a2.rs:6:18
  |
6 |     let rx2 = rx.clone();
  |                  ^^^^^ method not found in `std::sync::mpsc::Receiver<u32>`
```

Aynan shu tufayli kanal navbat vazifasini bajarmaydi: bir xabarni ikki iste'molchi olib qo'ymasligi uchun "ko'p iste'molchi" tip darajasida yopilgan. Bir nechta worker kerak bo'lsa nima qilish keyingi bo'limda.

### Ownership kanal orqali ko'chadi

Yuboruvchi `tx.send(value)`ni chaqirganda `value`ning egaligi kanalga o'tadi. Quyidagi kod yuborgandan keyin qiymatni ishlatmoqchi:

```rust
use std::sync::mpsc;
use std::thread;

struct Reading {
    sensor: String,
    value: f64,
}

fn main() {
    let (tx, rx) = mpsc::channel();
    let handle = thread::spawn(move || {
        let reading = Reading {
            sensor: "fuel-1".to_string(),
            value: 41.5,
        };
        tx.send(reading).unwrap();
        println!("yuborildi: {}", reading.sensor);
    });
    let got = rx.recv().unwrap();
    println!("{} = {}", got.sensor, got.value);
    handle.join().unwrap();
}
```

Bu kod kompilyatsiya bo'lmaydi:

```text
error[E0382]: borrow of moved value: `reading`
  --> a1.rs:17:35
   |
12 |         let reading = Reading {
   |             ------- move occurs because `reading` has type `Reading`, which does not implement the `Copy` trait
...
16 |         tx.send(reading).unwrap();
   |                 ------- value moved here
17 |         println!("yuborildi: {}", reading.sensor);
   |                                   ^^^^^^^^^^^^^^ value borrowed here after move
   |
note: if `Reading` implemented `Clone`, you could clone the value
```

Bu oddiy move xatosi (10-dars), lekin concurrency nuqtai nazaridan eng muhim kafolat: yuborilgan ma'lumotga endi faqat qabul qiluvchi egalik qiladi. Yuboruvchi qiymatning nusxasini saqlamoqchi bo'lsa, `clone()` qiladi (narxi bilan), yoki katta ma'lumotni `Arc` ichiga o'rab, `Arc`ni yuboradi (51-dars).

### Kanalning yopilishi

Kanal "ikki yarim"dan iborat va ulardan biri tashlansa, ikkinchisi buni bilib oladi (std hujjatining Disconnection bo'limi):

- Barcha `Sender`lar drop bo'lsa va bufer bo'sh bo'lsa, `rx.recv()` `Err(RecvError)` qaytaradi. Shu tufayli `for msg in rx` (yoki `rx.iter()`) kanal yopilganda o'zi tugaydi.
- `Receiver` drop bo'lsa, `tx.send(v)` `Err(SendError(v))` qaytaradi va qiymatni xato ichida qaytaradi: u yo'qolmaydi.

Eng ko'p uchraydigan xato shu qoidadan chiqadi: yuboruvchilarni clone qilib thread'larga berasiz, lekin asl `tx` main'da qoladi. Kanal hech qachon yopilmaydi va qabul qiluvchi tsikli abadiy kutadi. Dastur osilib qoladi, xato ham panic ham yo'q. Yechim: clone'larni thread'larga berib bo'lgach, `drop(tx)`.

## Misol: bir nechta datchik, bitta yig'uvchi

Uchta datchik thread'i yoqilg'i o'lchovlarini yuboradi, asosiy thread yig'adi. Thread'lar tartibi o'zgaruvchan, shuning uchun yig'ilgan natijani datchik bo'yicha guruhlab chop etamiz. Bir yuboruvchining xabarlari esa har doim yuborilish tartibida keladi (FIFO).

```rust run
use std::sync::mpsc;
use std::thread;

struct Reading {
    sensor: u32,
    liters: f64,
}

fn main() {
    let (tx, rx) = mpsc::channel();

    let mut producers = Vec::new();
    for sensor in 1..=3u32 {
        let tx = tx.clone();
        producers.push(thread::spawn(move || {
            for i in 0..4u32 {
                let liters = 40.0 - f64::from(sensor) * 2.0 - f64::from(i) * 0.5;
                tx.send(Reading { sensor, liters }).unwrap();
            }
        }));
    }
    // Asl yuboruvchini tashlamasak, rx.iter() hech qachon tugamaydi.
    drop(tx);

    let all: Vec<Reading> = rx.iter().collect();
    for p in producers {
        p.join().unwrap();
    }

    println!("jami xabar: {}", all.len());
    for sensor in 1..=3u32 {
        let own: Vec<f64> = all
            .iter()
            .filter(|r| r.sensor == sensor)
            .map(|r| r.liters)
            .collect();
        let min = own.iter().cloned().fold(f64::MAX, f64::min);
        println!("datchik {sensor}: {} ta o'lchov, min {min}", own.len());
    }
}
```

```text
jami xabar: 12
datchik 1: 4 ta o'lchov, min 36.5
datchik 2: 4 ta o'lchov, min 34.5
datchik 3: 4 ta o'lchov, min 32.5
```

Qaror va tafsilotlar:

- `drop(tx)` har thread o'z clone'ini olgandan keyin chaqiriladi. Uni olib tashlasangiz, dastur `rx.iter().collect()` da abadiy osilib qoladi.
- `all` ichidagi tartib (qaysi datchik birinchi kelgani) har ishga tushirishda farq qilishi mumkin, shuning uchun natija datchik bo'yicha filtrlanib chop etiladi: chiqish deterministik.
- `Reading` `Send`: faqat `u32` va `f64` ichida. Kanal orqali o'tadigan tip `T: Send` bo'lishi shart (50-dars), aks holda `Sender<T>` thread'ga o'tmaydi.
- Natijani yig'ish uchun mutex yo'q: har xabar yuboruvchidan qabul qiluvchiga ko'chadi.

## Chuqurroq: sync_channel va backpressure

`channel()`ning cheksiz buferi yashirin xavf. Producer tezroq bo'lsa (masalan, tarmoqdan nuqtalar oqimi) va consumer sekin bo'lsa (masalan, bazaga yozish), navbat cheksiz o'sadi: xotira tugaguncha. Hech qanday xato yoki ogohlantirish bo'lmaydi, servis bir kuni OOM bilan o'ladi.

`sync_channel(bound)` buferni `bound` ta xabar bilan cheklaydi. Bufer to'lganda `send` yuboruvchini bloklaydi, consumer bo'shatgach davom etadi. Natijada producer'ning tezligi consumer tezligiga tushadi: bu backpressure ("orqa bosim"), ya'ni sekin bosqich tezroq bosqichga "sekinlash" signalini beradi. Alohida holat: `sync_channel(0)` "rendezvous" kanal, har `send` mos `recv` bilan uchrashmaguncha qaytmaydi.

Bloklamaydigan variantlar ham bor. Quyidagi misol hammasini ketma-ket ko'rsatadi (bitta thread, shuning uchun natija deterministik):

```rust run
use std::sync::mpsc::{self, RecvTimeoutError, TryRecvError, TrySendError};
use std::thread;
use std::time::Duration;

fn main() {
    // 1. Chegaralangan kanal: bufer to'lsa try_send Full qaytaradi.
    let (tx, rx) = mpsc::sync_channel::<u32>(2);
    println!("1: {:?}", tx.try_send(1));
    println!("2: {:?}", tx.try_send(2));
    match tx.try_send(3) {
        Err(TrySendError::Full(v)) => println!("3: bufer to'la, {v} qaytib keldi"),
        other => println!("kutilmagan: {other:?}"),
    }
    println!("o'qildi: {:?}", rx.recv());
    println!("4: {:?}", tx.try_send(3));

    // 2. try_recv va recv_timeout.
    println!("{:?} {:?}", rx.try_recv(), rx.try_recv());
    println!("{:?}", rx.try_recv() == Err(TryRecvError::Empty));
    println!(
        "{:?}",
        rx.recv_timeout(Duration::from_millis(10)) == Err(RecvTimeoutError::Timeout)
    );

    // 3. Yuboruvchi tashlansa, recv Err qaytaradi.
    drop(tx);
    println!("{:?}", rx.recv());
    println!("{:?}", rx.try_recv());

    // 4. Qabul qiluvchi tashlansa, send qiymatni qaytaradi.
    let (tx, rx) = mpsc::channel::<String>();
    let h = thread::spawn(move || drop(rx));
    h.join().unwrap();
    let err = tx.send("yo'qolmasin".to_string()).unwrap_err();
    println!("send xatosi: {} / qiymat: {}", err, err.0);
}
```

```text
1: Ok(())
2: Ok(())
3: bufer to'la, 3 qaytib keldi
o'qildi: Ok(1)
4: Ok(())
Ok(2) Ok(3)
true
true
Err(RecvError)
Err(Disconnected)
send xatosi: sending on a closed channel / qiymat: yo'qolmasin
```

Natijalarni o'qish:

- `try_send(3)` bufer to'la bo'lgani uchun `Err(TrySendError::Full(3))` qaytaradi va qiymatni qaytaradi. Servisda siz shunda xabarni tashlab yuborishingiz (load shedding), keyinroq qayta urinishingiz yoki xato qaytarishingiz mumkin. Bloklash o'rniga tanlov sizda.
- `try_recv` kanal bo'sh bo'lsa `Err(Empty)` (kanal ochiq), yopilgan bo'lsa `Err(Disconnected)` qaytaradi: ikkalasi farqli ma'noda. `recv_timeout` esa kutish vaqtini cheklaydi va `Timeout` yoki `Disconnected` qaytaradi.
- Qabul qiluvchi yo'q bo'lsa `send` `SendError` qaytaradi va yuborilmagan qiymat `err.0` da qoladi. Servisda bu odatda "iste'molchi o'ldi, yuboruvchi ham to'xtasin" signali: `unwrap()` yoki tsiklni tugatish.

### Xabarlarni paketlab olish: recv va try_iter

Har xabar uchun alohida ish qimmat bo'lsa (masalan, bazaga bitta qator yozish o'rniga bir paket yozish), consumer xabarlarni guruhlab oladi: birinchisini `recv()` bilan kutadi, keyin kanalda hozir turganlarini `try_iter()` bilan kutmasdan yig'adi. `try_iter()` kanal bo'sh bo'lganda yoki yopilganda tugaydigan, hech qachon bloklanmaydigan iterator.

```rust run
use std::sync::mpsc;
use std::thread;

fn main() {
    let (tx, rx) = mpsc::channel::<u32>();

    let producer = thread::spawn(move || {
        for id in 1..=7 {
            tx.send(id).unwrap();
        }
    });
    producer.join().unwrap();

    // recv() birinchi xabarni kutadi, try_iter() esa kutmasdan qolganini oladi.
    let mut batches = Vec::new();
    while let Ok(first) = rx.recv() {
        let mut batch = vec![first];
        batch.extend(rx.try_iter().take(2));
        batches.push(batch);
    }
    println!("{batches:?}");
}
```

```text
[[1, 2, 3], [4, 5, 6], [7]]
```

Bu yerda producer oldindan tugagani (`join`) uchun natija deterministik. Haqiqiy servisda paket o'lchami kanalda o'sha lahzada nechta xabar turganiga bog'liq bo'ladi: yuklama past bo'lsa paketlar kichik, yuqori bo'lsa katta. `take(2)` paketning yuqori chegarasi: u bo'lmasa, tez producer paytida bitta paket cheksiz o'sishi mumkin. Tsikl `recv()` `Err` qaytarganda (hamma `Sender` tashlangan va bufer bo'sh) tugaydi, ya'ni oxirgi paket ham yo'qolmaydi.

## Chuqurroq: worker pool va std kanalining chegarasi

Bitta navbatdan bir nechta worker ish olishi kerak (masalan, 3 ta thread so'rovlarni parse qiladi). mpsc'da `Receiver` klon qilinmaydi va `Sync` emas (50-dars jadvali), shuning uchun standart yechim: `Arc<Mutex<Receiver<T>>>`. Har worker lock oladi, `recv()` qiladi, lock'ni tashlaydi va ishni lock'siz bajaradi.

```rust run
use std::sync::mpsc;
use std::sync::{Arc, Mutex};
use std::thread;

enum Job {
    Parse(u32),
    Stop,
}

fn main() {
    let (job_tx, job_rx) = mpsc::channel::<Job>();
    let (result_tx, result_rx) = mpsc::channel::<u32>();
    let job_rx = Arc::new(Mutex::new(job_rx));

    let mut workers = Vec::new();
    for _ in 0..3 {
        let job_rx = Arc::clone(&job_rx);
        let result_tx = result_tx.clone();
        workers.push(thread::spawn(move || {
            loop {
                // Guard shu qatorda tashlanadi: lock faqat recv uchun ushlab turiladi.
                let job = job_rx.lock().unwrap().recv();
                match job {
                    Ok(Job::Parse(n)) => result_tx.send(n * n).unwrap(),
                    Ok(Job::Stop) | Err(_) => break,
                }
            }
        }));
    }
    drop(result_tx);

    for n in 1..=10 {
        job_tx.send(Job::Parse(n)).unwrap();
    }
    for _ in 0..3 {
        job_tx.send(Job::Stop).unwrap();
    }

    let total: u32 = result_rx.iter().sum();
    for w in workers {
        w.join().unwrap();
    }
    println!("kvadratlar yig'indisi: {total}");
}
```

```text
kvadratlar yig'indisi: 385
```

Qaysi worker qaysi ishni olishi har safar farq qiladi, lekin yig'indi (1 dan 10 gacha kvadratlar yig'indisi) har doim 385. Tuzilma haqida:

- `Job` enum'i xabar turlarini va tugatish buyrug'ini (`Stop`) bitta tipda ifodalaydi (23-dars). Tugatishning ikkinchi yo'li ham ishlaydi: `job_tx` drop bo'lsa, `recv()` `Err` qaytaradi va worker chiqadi. Aniq `Stop` yoki kanalni yopish: ikkalasi ham to'g'ri, ammo qaysi biri ishlatilishini hujjatlashtiring.
- `job_rx.lock().unwrap().recv()` temporary guard `let` qatori tugashi bilan tashlanadi (51-dars). Agar guard `match job_rx.lock().unwrap().recv() { ... }` ichida yashasa, worker ishni lock ushlab turib bajarardi va boshqa worker'lar kutib qolardi: pool ketma-ket bo'lib qolardi. Bu 51-darsdagi tuzoqning kanaldagi ko'rinishi.
- Ikkita kanal ishlatildi: ish uchun va natija uchun. `result_tx` asl nusxasi tashlanadi (`drop(result_tx)`), shuning uchun `result_rx.iter()` barcha worker'lar tugagach tugaydi.

Std'dagi chegaralar. Birinchidan, kanal faqat bitta iste'molchiga mo'ljallangan, yuqoridagi `Arc<Mutex<Receiver>>` esa ishlaydi, lekin ichki lock sabab ko'p worker bilan kengaymaydi. Hujjatlarda ko'rsatilgan `std::sync::mpmc` modulining kanallari hali barqaror emas (`mpmc_channel` feature gate'i ostida, nightly kerak); `oneshot` kanal ham shunday. Ikkinchidan, std kanali sinxron: bir thread'ni bloklaydi. Async kodda (tokio) `tokio::sync::mpsc`, `oneshot`, `broadcast` va `watch` ishlatiladi (63-dars). Uchinchidan, kanal bitta jarayon ichida ishlaydi: jarayonlar yoki mashinalar orasida Redis, Kafka yoki boshqa broker kerak.

Ichki tarixdan: Rust 1.67 da std mpsc implementatsiyasi `crossbeam-channel` bilan almashtirildi (release notes: "Merge crossbeam-channel into std::sync::mpsc"), API esa o'zgarmadi. `Sender<T>` Rust 1.72 dan `Sync` (T: Send bo'lsa), shuning uchun `&Sender`ni scoped thread'larga clone qilmasdan berish mumkin.

## Qachon qo'llamaslik kerak

- **Hamma narsa uchun kanal emas.** `Vec` yoki `String` kanal orqali ko'chirilganda faqat uning boshqaruv qismi ko'chadi (heap buferi joyida qoladi), lekin katta massivni o'z ichiga olgan struct butunlay ko'chadi. Katta, faqat o'qiladigan ma'lumotni `Arc` ichiga o'rab, `Arc`ni yuboring.
- **Faqat natijani qaytarish kerak bo'lsa.** Thread natijasi uchun `JoinHandle<T>` (49-dars) yoki scoped thread yetarli. Kanalni har natija uchun yaratmang.
- **Cheksiz kanal ishlab chiqarish servisida.** Navbat uzunligini chegaralashni o'ylamasdan `channel()` ishlatish OOM'ga yo'l ochadi. Bound tanlang yoki `try_send` bilan yuklamani tashlab yuboring.
- **Taqsimlangan holat.** Konfiguratsiya yoki hisoblagich kabi hamma o'qiydigan qiymat uchun xabar uzatish noqulay: `RwLock` yoki `Atomic*` (53-dars) oddiyroq.
- **Qo'lda sinxronizatsiya kerak bo'lsa.** "Navbat bo'sh emas" shartini kutish uchun kanalning o'zi ishlaydi; lekin murakkab shartlar uchun `Condvar` (54-dars).

## Boshqa tillar bilan: Go va Node.js

Go'da `chan T` tilning bir qismi: har qanday goroutine yuboradi va qabul qiladi, `select` bir nechta kanalni kutadi, kanal ko'p qabul qiluvchini qo'llaydi. `make(chan T, n)` Rust'ning `sync_channel(n)`ga mos. Farq: Go'da yopish sender tomondan `close(ch)` bilan aniq bajariladi, Rust'da kanal tashlash (drop) bilan yopiladi. Go'da yopilgan kanalga yuborish panic, Rust'da `send` `Err` qaytaradi. Rust std'da `select` yo'q (tokio'da `select!` bor, 62-dars).

Node.js'da `worker_threads` bilan `postMessage` xabarni structured clone orqali nusxalaydi. Rust'da ko'chirish nusxasiz bo'ladi (move), shuning uchun katta buffer'lar uchun arzonroq.

## Xulosa

- `mpsc::channel()` `(Sender<T>, Receiver<T>)` beradi: `Sender` clone qilinadi (ko'p producer), `Receiver` yo'q (bitta consumer).
- `send` qiymatni egalik bilan ko'chiradi: yuborgandan keyin ishlatish E0382. Kanal orqali o'tadigan `T` `Send` bo'lishi shart.
- Kanal yopilishi drop bilan aniqlanadi: barcha `Sender` tashlansa `recv()` `Err`, `for msg in rx` tugaydi; `Receiver` tashlansa `send` qiymatni `Err` ichida qaytaradi. Asl `tx`ni `drop` qilishni unutmang.
- `channel()` cheksiz bufer: tez producer + sekin consumer = xotira o'sishi. `sync_channel(n)` buferni cheklaydi va `send`ni bloklaydi (backpressure); `try_send` bloklamasdan `Full` qaytaradi.
- Bir nechta worker uchun `Arc<Mutex<Receiver<T>>>`, lekin guard'ni `recv`dan keyin darhol tashlang; std'dagi mpmc va oneshot hali barqaror emas.
- Async kodda `tokio::sync` kanallari ishlatiladi (63-dars); jarayonlar orasida esa tashqi broker.
