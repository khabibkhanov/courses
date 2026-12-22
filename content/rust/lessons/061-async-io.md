---
n: 61
slug: async-io
title: "Async I/O: TcpListener, AsyncRead/AsyncWrite va echo server"
summary: "AsyncRead va AsyncWrite trait'lari, AsyncReadExt/AsyncWriteExt metodlari, read'ning Ok(0) (EOF) ma'nosi, TCP bayt oqimi ekanini hisobga olgan holda framing, socket'ni split qilish va echo server qurish; tarmoqsiz test uchun tokio::io::duplex."
duration: 50
sources:
  - id: tokio-tutorial
    note: "I/O va Framing bo'limlari: AsyncRead/AsyncWrite, read va Ok(0), io::copy, io::split va TcpStream::split, echo server, EOF bilan ishlash"
  - id: tokio-docs
    note: "tokio::io va tokio::net hujjatlari: AsyncReadExt, AsyncWriteExt, BufReader, duplex, TcpListener, TcpStream; metodlarning cancel safety bo'limlari"
  - id: async-book
    note: "Async I/O haqidagi bo'lim (part-guide): nega async I/O thread'ni bloklamaydi, readiness va waker"
quiz:
  - q: "`socket.read(&mut bufer).await` `Ok(0)` qaytardi (bufer bo'sh emas). Bu nimani anglatadi?"
    options:
      - "Peer hozircha ma'lumot yubormadi, birozdan keyin qayta o'qish kerak"
      - "Xato yuz berdi: nol bayt o'qilishi buzilgan ulanishni bildiradi"
      - "Ichki o'qish timeout'i tugadi, ulanish esa hali ham ochiq turibdi"
      - "Peer yozish tomonini yopdi (EOF), o'qish tsiklidan chiqish kerak"
    answer: 3
    explain: "Ma'lumot yo'q bo'lsa `read` Pending qiladi (await ichida kutadi), Ok(0) qaytarmaydi. Ok(0) bo'sh bo'lmagan bufer uchun faqat stream tugaganini bildiradi. Bu holda keyingi read'lar ham darhol Ok(0) qaytaradi, shuning uchun tsiklda EOF'ni tekshirmasangiz, CPU'ni to'ldiradigan cheksiz tsikl hosil bo'ladi."
  - q: "Mijoz TCP orqali ketma-ket ikkita xabar yubordi: `write_all(b\"AAAA\")` va `write_all(b\"BBBB\")`. Server tomonida `read(&mut [0u8; 16])` ikki marta chaqirilsa, natijalar qanday bo'lishi mumkin?"
    options:
      - "Aniq ikki marta 4 baytdan: TCP har bir `write` chegarasini saqlaydi"
      - "Birinchisi AAAABBBB ni qaytarishi mumkin: TCP oqimida xabar chegarasi yo'q"
      - "Birinchi read 16 baytlik bufer to'lguncha albatta Pending bo'lib turadi"
      - "Ikkinchi read Err qaytaradi, chunki bufer ikkala xabarga mo'ljallanmagan"
    answer: 1
    explain: "TCP xabarlarni emas, baytlar oqimini uzatadi. read mavjud baytlarning bir qismini yoki hammasini berishi mumkin (1 dan bufer hajmigacha). Shuning uchun protokolda xabar chegarasini o'zingiz belgilaysiz: qator oxiri (`\\n`), uzunlik prefiksi yoki ajratuvchi (framing)."
  - q: |
      Bu kod nega kompilyatsiya bo'lmaydi?

      ```rust
      use tokio::net::TcpStream;

      #[tokio::main]
      async fn main() -> std::io::Result<()> {
          let mut socket = TcpStream::connect("127.0.0.1:8080").await?;
          let mut bufer = [0u8; 64];
          let n = socket.read(&mut bufer).await?;
          Ok(())
      }
      ```
    options:
      - "`read` `&mut [u8]` ni emas, faqat `Vec<u8>` ni qabul qiladi"
      - "`TcpStream::connect` async emas, unga `.await` yozib bo'lmaydi"
      - "`AsyncReadExt` trait'i scope'ga import qilinmagan (E0599)"
      - "`main` async bo'lgani uchun `std::io::Result` qaytara olmaydi"
    answer: 2
    explain: "`read`, `write_all` kabi qulay metodlar `AsyncReadExt`/`AsyncWriteExt` extension trait'larida. Rust'da trait metodini chaqirish uchun trait scope'da bo'lishi kerak: `use tokio::io::AsyncReadExt;`. Compiler xato matnida aynan shuni taklif qiladi. Asosiy AsyncRead trait'ida faqat `poll_read` bor."
  - q: "Echo server uchun `io::copy(&mut socket, &mut socket).await` yozildi. Nima uchun xato (E0499) va qanday tuzatiladi?"
    options:
      - "`copy` faqat fayllar bilan ishlaydi, `TcpStream` uchun tsikl yozish kerak"
      - "Ikki marta `&mut socket` olinyapti, uni `split()` bilan ajratish kerak"
      - "Socket Clone bo'lishi kerak, ikkinchi argumentga `socket.clone()` beriladi"
      - "`copy` async emas, uni `spawn_blocking` ichida chaqirish kerak"
    answer: 1
    explain: "Reader va writer sifatida bir xil `socket` uchun ikkita `&mut` borrow bir vaqtda mavjud bo'la olmaydi: borrow checker qoidasi (12-dars). TcpStream::split ikkita yarim (ReadHalf, WriteHalf) beradi: ular bir-birini bloklamaydi. TcpStream Clone emas. copy async va TcpStream bilan ishlaydi."
  - q: "`socket.write(&xabar).await?` natijasi `Ok(5)`, `xabar` esa 12 bayt. To'g'ri xulosa qaysi?"
    options:
      - "Faqat 5 bayt yozildi, to'liq yuborish uchun `write_all` kerak"
      - "Hamma 12 bayt yozildi, 5 esa tizim chaqiruvlari sonini bildiradi"
      - "Qolgan 7 bayt navbatga qo'yildi va tokio ularni o'zi yuboradi"
      - "Yozishda xato bo'ldi, 5 esa `Ok` ichiga o'ralgan xato kodidir"
    answer: 0
    explain: "`write` bufer ichidan bir qismini yozishi va yozilgan bayt sonini qaytarishi mumkin. Qolganini yozish uchun yana chaqirish kerak. `write_all` buni tsiklda o'zi bajaradi va hammasi yozilguncha (yoki xato bo'lguncha) kutadi. Shuning uchun xabar yuborishda odatda `write_all` ishlatiladi."
  - q: "Async server ichida `std::net::TcpListener::accept()` ishlatish qanday xato?"
    options:
      - "Xato emas: `std::net` runtime ichida o'zi non-blocking ishlaydi"
      - "Kompilyatsiya bo'lmaydi: std I/O tiplari async kontekstda taqiqlangan"
      - "Thread bloklanadi va shu worker'dagi boshqa task'lar to'xtab qoladi"
      - "Muammo faqat Windows'da chiqadi, Linux'da thread uxlamaydi"
    answer: 2
    explain: "std'ning accept/read/write funksiyalari OS chaqiruvini sinxron bajaradi va thread'ni uxlatadi. Async task'da bu worker thread'ni band qiladi va shu worker'dagi task'lar to'xtaydi (66-dars). `tokio::net::TcpListener::accept().await` esa soketni non-blocking rejimda ishlatadi, tayyor bo'lmasa task'ni Pending qilib, waker orqali uyg'otiladi. Kompilyator std chaqiruvini tekshirmaydi."
task:
  title: "Qator protokoli: koordinatani tekshiradigan xizmat"
  prompt: |
    `xizmat` funksiyasi har kelgan qatorni o'qib, o'zini qaytaradi (echo). Uni "lat,lon" formatidagi koordinatani tekshiradigan protokolga aylantiring: qator ikki `f64` ga ajratilsa, `OK <lat> <lon>` qaytaring, aks holda `XATO`. Javob ham qator (`\n` bilan tugaydi).

    `xizmat` generic (`AsyncRead + AsyncWrite + Unpin`) bo'lib qolsin: `main` uni tarmoqsiz, `tokio::io::duplex` bilan sinaydi. Kutilgan chiqish: `OK 41.31 69.24`, `XATO`, `OK 41.29 69.3` (f64 `69.30`ni `69.3` deb chop etadi). `main` dagi tekshiruv (`assert_eq!`) bilan natijani tasdiqlang.
  lang: rust
  starter: |
    use tokio::io::{AsyncBufReadExt, AsyncRead, AsyncWrite, AsyncWriteExt, BufReader, duplex, split};

    /// Har qatorni o'qib, o'zini qaytaradi (echo).
    async fn xizmat<S>(stream: S)
    where
        S: AsyncRead + AsyncWrite + Unpin,
    {
        let (oqish, mut yozish) = split(stream);
        let mut qatorlar = BufReader::new(oqish).lines();
        while let Some(qator) = qatorlar.next_line().await.unwrap() {
            yozish
                .write_all(format!("{qator}\n").as_bytes())
                .await
                .unwrap();
        }
    }

    #[tokio::main]
    async fn main() {
        let (mijoz, server) = duplex(256);
        let server_task = tokio::spawn(xizmat(server));

        let (oqish, mut yozish) = split(mijoz);
        yozish
            .write_all(b"41.31,69.24\nnoto'g'ri\n41.29,69.30\n")
            .await
            .unwrap();
        yozish.shutdown().await.unwrap();

        let mut javoblar = BufReader::new(oqish).lines();
        while let Some(qator) = javoblar.next_line().await.unwrap() {
            println!("javob: {qator}");
        }
        server_task.await.unwrap();
    }
  solution: |
    use tokio::io::{AsyncBufReadExt, AsyncRead, AsyncWrite, AsyncWriteExt, BufReader, duplex, split};

    /// "lat,lon" formatidagi har qatorni tekshiradi: to'g'ri bo'lsa `OK lat lon`,
    /// aks holda `XATO` qaytaradi.
    async fn xizmat<S>(stream: S)
    where
        S: AsyncRead + AsyncWrite + Unpin,
    {
        let (oqish, mut yozish) = split(stream);
        let mut qatorlar = BufReader::new(oqish).lines();
        while let Some(qator) = qatorlar.next_line().await.unwrap() {
            let javob = match qator.split_once(',') {
                Some((lat, lon)) => match (lat.trim().parse::<f64>(), lon.trim().parse::<f64>()) {
                    (Ok(lat), Ok(lon)) => format!("OK {lat} {lon}\n"),
                    _ => "XATO\n".to_string(),
                },
                None => "XATO\n".to_string(),
            };
            yozish.write_all(javob.as_bytes()).await.unwrap();
        }
    }

    #[tokio::main]
    async fn main() {
        let (mijoz, server) = duplex(256);
        let server_task = tokio::spawn(xizmat(server));

        let (oqish, mut yozish) = split(mijoz);
        yozish
            .write_all(b"41.31,69.24\nnoto'g'ri\n41.29,69.30\n")
            .await
            .unwrap();
        yozish.shutdown().await.unwrap();

        let mut javoblar = BufReader::new(oqish).lines();
        let mut hammasi = Vec::new();
        while let Some(qator) = javoblar.next_line().await.unwrap() {
            println!("javob: {qator}");
            hammasi.push(qator);
        }
        server_task.await.unwrap();
        assert_eq!(hammasi, ["OK 41.31 69.24", "XATO", "OK 41.29 69.3"]);
    }
  solutionNotes: |
    - `xizmat` konkret `TcpStream`ga emas, `AsyncRead + AsyncWrite + Unpin`ga bog'langan. Shuning uchun uni xotiradagi `duplex` bilan, tarmoqsiz, tez va deterministik sinash mumkin; production'da esa o'sha funksiya `TcpStream` bilan ishlaydi.
    - `split(stream)` bitta stream'dan mustaqil o'qish va yozish tomonlarini beradi, shuning uchun bitta `&mut` ikki marta olinmaydi (E0499).
    - `BufReader::lines()` qatorlarni ajratadi: TCP'da xabar chegarasi yo'q, qator oxiri (`\n`) bu protokolning framing qoidasi.
    - Mijoz `shutdown()` bilan yozish tomonini yopadi: server `next_line()` `Ok(None)` (EOF) oladi va tsikldan chiqadi, so'ng stream drop bo'lib, mijozning o'qishi ham tugaydi. `shutdown`siz mijozning `lines()` tsikli abadiy kutardi.
    - `f64::to_string` `69.30`ni `69.3` chop etadi: format xususiyati, xato emas.
  checklist:
    - "To'g'ri qator uchun `OK lat lon`, noto'g'ri uchun `XATO` qaytadi"
    - "Javoblar `\\n` bilan tugaydi va `write_all` ishlatilgan"
    - "`xizmat` generic: `AsyncRead + AsyncWrite + Unpin` bound saqlangan"
    - "Mijoz yozish tomonini `shutdown()` bilan yopadi, dastur osilib qolmaydi"
---

## Muammo

Backend servisning asosiy ishi baytlarni olish va yuborish: GPS qurilmasidan kelgan paket, bazadan kelgan javob, boshqa servisga so'rov. 57-darsdagi misolda biz `sleep` bilan "tarmoq kutishi"ni taqlid qildik. Endi haqiqiy I/O: socket'dan o'qish va unga yozish.

Async I/O'ni bilmaslik uch xil xatoga olib keladi. Birinchisi: async kod ichida `std::net` ishlatish, ya'ni worker thread'ni bloklash (66-dars). Ikkinchisi: TCP'ni "xabarlar oqimi" deb o'ylash. TCP baytlar oqimi, bitta `read` yarim xabar yoki ikki xabarni birga qaytarishi mumkin. Uchinchisi: `read` nol qaytarganda nima qilishni bilmaslik, natijada tsikl cheksiz aylanadi.

Node.js'da `socket.on("data", chunk => ...)` ham xuddi shu muammoga duch keladi: `chunk` xabar emas, bayt parchasi. Rust'da farq: I/O `async fn` bilan, ketma-ket o'qiladigan ko'rinishda yoziladi va callback'lar yo'q.

## Asosiy g'oya

### AsyncRead va AsyncWrite

Tokio tutorial'iga ko'ra async I/O std bilan bir xil ishlaydi, faqat asinxron. O'qish uchun `AsyncRead`, yozish uchun `AsyncWrite` trait'i bor va ularni `TcpStream`, `File`, `Stdout` kabi tiplar implement qiladi. `&[u8]` `AsyncRead`ni, `Vec<u8>` esa `AsyncWrite`ni implement qiladi, shuning uchun bayt massivini reader, `Vec`ni writer o'rnida ishlatish mumkin (testlarda qulay).

Bu trait'larning o'zida faqat past darajali `poll_read` va `poll_write` metodlari bor, ya'ni 58-darsdagi `poll` modeli. Ularni to'g'ridan-to'g'ri chaqirmaysiz. Qulay `async fn` metodlar `AsyncReadExt` va `AsyncWriteExt` extension trait'larida. Ular `tokio::io` ichida, va ularni `use` bilan olib kirmasangiz, metod topilmaydi (pastda xato matnini ko'ramiz).

| Metod | Nima qiladi |
|---|---|
| `read(&mut buf)` | Bufer hajmigacha bayt o'qiydi, o'qilgan sonini qaytaradi. `Ok(0)` stream tugaganini bildiradi |
| `read_exact(&mut buf)` | Buferni to'liq to'ldirguncha o'qiydi, stream erta tugasa `UnexpectedEof` xato beradi |
| `read_to_end(&mut vec)` / `read_to_string` | EOF'gacha hammasini o'qiydi |
| `write(&buf)` | Buferning bir qismini yozishi mumkin, yozilgan sonini qaytaradi |
| `write_all(&buf)` | Hamma baytni yozguncha tsiklda urinadi |
| `flush()`, `shutdown()` | Buferlarni chiqaradi; `shutdown` yozish tomonini yopadi (peer EOF oladi) |

Eslatma: `tokio::io::AsyncRead` va `futures::io::AsyncRead` (futures-io crate'i) ikki xil trait, ularning `poll_read` imzolari farq qiladi. Ikki ekotizimni ulash uchun adapter kerak bo'ladi (`tokio-util` ichidagi `compat`).

### Ok(0): stream tugagan

Tutorial'ning ta'kidlashicha, `read()` `Ok(0)` qaytarsa, stream yopilgan: keyingi `read`lar ham darhol `Ok(0)` beradi. `TcpStream`da bu o'qish tomoni yopilganini bildiradi. Tutorial ayniqsa shuni qayd etadi: EOF'da o'qish tsiklidan chiqmaslik keng tarqalgan xato manbai.

Muhim farq: ma'lumot hozircha yo'q bo'lsa `read` `Ok(0)` qaytarmaydi, `.await` ichida Pending bo'lib turadi. `Ok(0)` faqat "kutmang, hech narsa kelmaydi" degani (bufer bo'sh bo'lmasa).

```rust run
use tokio::io::{AsyncReadExt, AsyncWriteExt, duplex};

#[tokio::main]
async fn main() {
    let (mut yozuvchi, mut oquvchi) = duplex(64);

    yozuvchi.write_all(b"GPS:41.31,69.24;").await.unwrap();
    drop(yozuvchi); // yozuvchi yopildi: oqish tomonida EOF bo'ladi

    let mut bufer = [0u8; 6];
    loop {
        let n = oquvchi.read(&mut bufer).await.unwrap();
        if n == 0 {
            println!("read() Ok(0) qaytardi: stream yopilgan");
            break;
        }
        println!("{n} bayt: {:?}", String::from_utf8_lossy(&bufer[..n]));
    }
}
```

```text
6 bayt: "GPS:41"
6 bayt: ".31,69"
4 bayt: ".24;"
read() Ok(0) qaytardi: stream yopilgan
```

Bu tajribada yozuvchi 16 bayt yozdi va yopildi (`drop`). O'qish tomoni 6 baytlik buferda olti, olti va to'rt bayt oldi, keyin `Ok(0)`. Ya'ni `read` bufer sig'imi bilan chegaralangan, o'qilgan sonini qaytaradi va EOF'ni nol bilan bildiradi.

## Chuqurroq: framing, split va echo

### TCP: bayt oqimi va framing

TCP kafolatlaydi: baytlar tartibda va yo'qolmasdan keladi. Lekin `write_all`ning chegarasini saqlamaydi. Yuborilgan "AAAA" va "BBBB" mijoz tomonida "AAAABBBB" bitta `read`da kelishi, yoki "AA" va "AABBBB" kabi bo'linib kelishi mumkin. Shuning uchun har protokol xabar chegarasini o'zi belgilashi kerak. Eng keng tarqalgan ikki usul:

1. **Ajratuvchi**: masalan har xabar `\n` bilan tugaydi (matnli protokollar, HTTP sarlavhalari). `BufReader::lines()` shuni qiladi.
2. **Uzunlik prefiksi**: har xabardan oldin uning uzunligi yoziladi. Binar protokollar uchun qulay, chunki ma'lumot ichida istalgan bayt bo'lishi mumkin.

Quyidagi misolda ikkala usulni tarmoqsiz ko'ramiz. Avval qator protokoli: mijoz ikkita GPS yozuvini yuboradi, server har birini katta harfga o'tkazib `OK` bilan qaytaradi.

```rust run
use tokio::io::{AsyncBufReadExt, AsyncWriteExt, BufReader, duplex, split};

#[tokio::main]
async fn main() {
    // duplex: xotiradagi ulangan socket juftligi, tarmoqsiz
    let (mijoz, server) = duplex(64);

    let server_task = tokio::spawn(async move {
        let (oqish, mut yozish) = split(server);
        let mut qatorlar = BufReader::new(oqish).lines();
        let mut qabul_qilingan = 0;
        while let Some(qator) = qatorlar.next_line().await.unwrap() {
            qabul_qilingan += 1;
            let javob = format!("OK {}\n", qator.to_uppercase());
            yozish.write_all(javob.as_bytes()).await.unwrap();
        }
        qabul_qilingan
    });

    let (oqish, mut yozish) = split(mijoz);
    yozish
        .write_all(b"ab-123 41.31\nab-124 41.29\n")
        .await
        .unwrap();
    // Yozish tomonini yopamiz: server tomonda EOF (Ok(None)) paydo bo'ladi
    yozish.shutdown().await.unwrap();

    let mut javoblar = BufReader::new(oqish).lines();
    while let Some(qator) = javoblar.next_line().await.unwrap() {
        println!("javob: {qator}");
    }
    println!("server {} qator qabul qildi", server_task.await.unwrap());
}
```

```text
javob: OK AB-123 41.31
javob: OK AB-124 41.29
server 2 qator qabul qildi
```

Mana nimalar bor. `duplex(64)` xotirada ulangan ikkita stream beradi (haqiqiy socket juftligiga o'xshash), 64 bu bir tomonga yozilganda to'lgunga qadar sig'adigan bayt miqdori, undan keyin `write` Pending bo'ladi (bu backpressure, 66-darsda). `split(server)` streamni o'qish va yozish yarimlariga ajratadi, `BufReader::new(...).lines()` esa qatorlarni ajratib `next_line().await` bilan beradi (`Ok(None)` EOF). Server mijoz yozish tomonini yopganini (`shutdown`) ko'rib, tsiklni tugatadi, so'ng stream drop bo'ladi va mijozning o'qishi ham tugaydi. Agar mijoz `shutdown`ni unutsa, server qator kutishda davom etadi va ikkala tomon bir-birini kutib osilib qoladi.

Uzunlik prefiksi bilan:

```rust run
use tokio::io::{AsyncReadExt, AsyncWriteExt, DuplexStream, duplex};

/// Kadr: 4 bayt uzunlik (big-endian) va shuncha bayt ma'lumot.
async fn kadr_yoz(stream: &mut DuplexStream, ma_lumot: &[u8]) -> std::io::Result<()> {
    stream.write_u32(ma_lumot.len() as u32).await?;
    stream.write_all(ma_lumot).await
}

async fn kadr_oqi(stream: &mut DuplexStream) -> std::io::Result<Option<Vec<u8>>> {
    let uzunlik = match stream.read_u32().await {
        Ok(n) => n as usize,
        Err(xato) if xato.kind() == std::io::ErrorKind::UnexpectedEof => return Ok(None),
        Err(xato) => return Err(xato),
    };
    let mut ma_lumot = vec![0u8; uzunlik];
    stream.read_exact(&mut ma_lumot).await?;
    Ok(Some(ma_lumot))
}

#[tokio::main]
async fn main() -> std::io::Result<()> {
    let (mut a, mut b) = duplex(1024);

    let yozuvchi = tokio::spawn(async move {
        for xabar in ["41.31,69.24", "", "yoqilgi=38.5"] {
            kadr_yoz(&mut a, xabar.as_bytes()).await.unwrap();
        }
    });

    while let Some(kadr) = kadr_oqi(&mut b).await? {
        println!(
            "kadr ({} bayt): {:?}",
            kadr.len(),
            String::from_utf8_lossy(&kadr)
        );
    }
    yozuvchi.await.unwrap();
    println!("barcha kadrlar o'qildi");
    Ok(())
}
```

```text
kadr (11 bayt): "41.31,69.24"
kadr (0 bayt): ""
kadr (12 bayt): "yoqilgi=38.5"
barcha kadrlar o'qildi
```

`write_u32` va `read_u32` big-endian 4 bayt uzunlikni yozadi/o'qiydi, `read_exact` esa aynan shuncha baytni kutadi. Bo'sh xabar (0 bayt) ham to'g'ri o'tdi: uzunlik 0, `read_exact` bo'sh buferni darhol to'ldiradi. EOF `read_u32`da `UnexpectedEof` xatosi sifatida ko'rinadi va biz uni toza tugash (`None`) deb talqin qildik. Haqiqiy protokolda uzunlikka yuqori chegara qo'yish kerak: aks holda mijoz `4 GiB` uzunlikni yuborib, serverni xotirasiz qoldirishi mumkin. (Yana: `read_exact` cancel-safe emas, 62-darsga qarang.)

### Socket'ni split qilish: borrow checker yana

Echo serverning eng qisqa varianti `io::copy(reader, writer)`: o'qiganini yozadi. Lekin bir socket ham reader, ham writer. Quyidagi kod kompilyatsiya bo'lmaydi:

```rust
use tokio::io;
use tokio::net::TcpListener;

#[tokio::main]
async fn main() -> io::Result<()> {
    let listener = TcpListener::bind("127.0.0.1:0").await?;
    let (mut socket, _) = listener.accept().await?;
    io::copy(&mut socket, &mut socket).await?;
    Ok(())
}
```

```text
error[E0499]: cannot borrow `socket` as mutable more than once at a time
 --> src/main.rs:8:27
  |
8 |     io::copy(&mut socket, &mut socket).await?;
  |     -------- -----------  ^^^^^^^^^^^ second mutable borrow occurs here
  |     |        |
  |     |        first mutable borrow occurs here
  |     first borrow later used by call

For more information about this error, try `rustc --explain E0499`.
```

Bu E0499, 12-darsdagi tanish qoida: bir vaqtda bitta `&mut`. Yechim: socket'ni ikki yarimga bo'lish. Tutorial uchta usulni beradi: `io::split(socket)` har qanday `AsyncRead + AsyncWrite` uchun ishlaydi (ichida `Arc` va `Mutex` bor, shuning uchun yarimlar task'lar orasida o'tkazilishi mumkin), `TcpStream::split(&mut self)` esa reference oladi, arzon va allocation'siz, lekin ikkala yarim bitta task ichida qolishi shart, `TcpStream::into_split()` esa egalik oladigan, alohida task'larga o'tkaziladigan yarimlar beradi.

### Compiler xatosi: trait scope'da emas

Boshqa tipik xato: `AsyncReadExt`ni import qilmaslik.

```rust
use tokio::net::TcpStream;

#[tokio::main]
async fn main() -> std::io::Result<()> {
    let mut socket = TcpStream::connect("127.0.0.1:8080").await?;
    let mut bufer = [0u8; 64];
    let n = socket.read(&mut bufer).await?;
    println!("{n} bayt");
    Ok(())
}
```

Bu kod kompilyatsiya bo'lmaydi:

```text
error[E0599]: no method named `read` found for struct `tokio::net::TcpStream` in the current scope
   --> src/main.rs:7:20
    |
  7 |     let n = socket.read(&mut bufer).await?;
    |                    ^^^^
    |
   ::: /root/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/tokio-1.54.1/src/io/util/async_read_ext.rs:177:12
    |
177 |         fn read<'a>(&'a mut self, buf: &'a mut [u8]) -> Read<'a, Self>
    |            ---- the method is available for `tokio::net::TcpStream` here
    |
    = help: items from traits can only be used if the trait is in scope
help: trait `AsyncReadExt` which provides `read` is implemented but not in scope; perhaps you want to import it
    |
  1 + use tokio::io::AsyncReadExt;
    |
help: there is a method `ready` with a similar name
    |
  7 |     let n = socket.ready(&mut bufer).await?;
    |                        +

For more information about this error, try `rustc --explain E0599`.
```

Xato matni muammoni aniq aytadi: `read` `AsyncReadExt` trait'ida va u scope'da emas. `help` aynan to'g'ri `use` qatorini beradi. "there is a method `ready` with a similar name" taklifiga e'tibor bermang: u `TcpStream::ready` (boshqa metod).

## Misol: echo server

Endi haqiqiy TCP. Server `127.0.0.1:0` ga bog'lanadi (0 port OS'ga tanlashni topshiradi, `local_addr()` tanlangan portni beradi), har ulanishni alohida task'da qayta ishlaydi va o'qiganini qaytaradi. Mijoz xuddi shu dasturda ikkita ulanish ochib, yozadi, yozish tomonini yopadi va javobni oxirigacha o'qiydi. Bu tarmoq (loopback) ishlatadi, shuning uchun u run bloki emas; kod lokal ishga tushirilgan.

```rust
use tokio::io::{AsyncReadExt, AsyncWriteExt};
use tokio::net::{TcpListener, TcpStream};

async fn echo(mut socket: TcpStream) {
    let mut bufer = [0u8; 1024];
    loop {
        match socket.read(&mut bufer).await {
            // Ok(0): peer yozish tomonini yopdi (EOF)
            Ok(0) => return,
            Ok(n) => {
                if socket.write_all(&bufer[..n]).await.is_err() {
                    return;
                }
            }
            Err(_) => return,
        }
    }
}

#[tokio::main]
async fn main() -> std::io::Result<()> {
    let listener = TcpListener::bind("127.0.0.1:0").await?;
    let manzil = listener.local_addr()?;

    let server = tokio::spawn(async move {
        // Ikkita ulanishga xizmat qilib, to'xtaymiz
        for _ in 0..2 {
            let (socket, _) = listener.accept().await.unwrap();
            tokio::spawn(echo(socket));
        }
    });

    for xabar in ["salom", "ab-123 41.31"] {
        let mut mijoz = TcpStream::connect(manzil).await?;
        mijoz.write_all(xabar.as_bytes()).await?;
        mijoz.shutdown().await?;

        let mut javob = String::new();
        mijoz.read_to_string(&mut javob).await?;
        println!("echo: {javob}");
    }

    server.await.unwrap();
    Ok(())
}
```

```text
echo: salom
echo: ab-123 41.31
```

Server tuzilishi: `accept().await` tayyor ulanishni kutadi (thread'ni bloklamasdan). Har ulanish `tokio::spawn(echo(socket))` bilan alohida task'ga beriladi, `socket` task'ga ko'chadi (60-darsdagi `'static` talab uchun, `move` kerak emas, chunki `echo(socket)` argumentni qiymat bilan oladi). Task ichida tsikl: `read` nechta bayt kelsa shuncha qaytaradi, `Ok(0)` da chiqadi. Mijoz tomonida `shutdown()` yozish tomonini yopadi: server `Ok(0)` ko'radi, `echo` tugaydi, socket drop bo'ladi va mijozdagi `read_to_string` ham EOF oladi.

Xuddi shu serverni `io::copy` bilan bir qatorda yozish mumkin, `split` bilan:

```rust
use tokio::io;
use tokio::io::{AsyncReadExt, AsyncWriteExt};
use tokio::net::{TcpListener, TcpStream};

#[tokio::main]
async fn main() -> io::Result<()> {
    let listener = TcpListener::bind("127.0.0.1:0").await?;
    let manzil = listener.local_addr()?;

    let server = tokio::spawn(async move {
        let (mut socket, _) = listener.accept().await.unwrap();
        // Bir socket ham o'qiydi, ham yozadi: &mut ikki marta olinmasligi uchun split
        let (mut oqish, mut yozish) = socket.split();
        let nusxalangan = io::copy(&mut oqish, &mut yozish).await.unwrap();
        nusxalangan
    });

    let mut mijoz = TcpStream::connect(manzil).await?;
    mijoz.write_all(b"telemetriya paketi").await?;
    mijoz.shutdown().await?;
    let mut javob = String::new();
    mijoz.read_to_string(&mut javob).await?;
    println!("javob: {javob}");
    println!("server {} bayt nusxaladi", server.await.unwrap());
    Ok(())
}
```

```text
javob: telemetriya paketi
server 18 bayt nusxaladi
```

`copy` EOF'gacha o'qiydi va yozadi, nusxalangan baytlar sonini qaytaradi (bu yerda 18). Bu kamroq nazorat beradi (xatolarni bayt-bayt boshqarib bo'lmaydi), lekin sodda proksi yoki echo uchun eng yaxshi variant.

## Qachon qo'llamaslik kerak

- **Fayllar bilan tokio::fs.** Tokio'ning `File` tipi OS'da haqiqiy async fayl I/O qilmaydi: u blocking pool'dagi thread'larda std chaqiruvlarini bajaradi. Kichik konfiguratsiya faylini o'qish uchun oddiy `std::fs` (startupda) yetarli va tez. Katta yuklarda `tokio::fs` yoki `spawn_blocking` ishlating.
- **Kam ulanish.** Bir necha ulanish uchun oddiy thread'lar va `std::net` yetarli (57-dars).
- **Xabar chegarasini TCP'dan kutish.** Hech qachon "bitta `read` = bitta xabar" deb yozmang: sinov muhitida (loopback, kichik xabar) ishlaydi, production'da buzilib qoladi. Har doim framing: `lines()`, uzunlik prefiksi yoki tayyor `tokio-util` codec'lari.
- **Xotirani chegaralamaslik.** Uzunlik prefiksi yoki qator uzunligiga yuqori chegara qo'ying; aks holda bir mijoz serverni xotirasiz qoldira oladi.
- **`unbounded` bufer.** `read_to_end` ishonchsiz mijozdan kelgan oqimda cheksiz xotira ishlatadi: `take(limit)` bilan cheklang.

## Boshqa tillar bilan: Node.js stream'lar va Go net.Conn

Node.js'da `net.Socket` `data` hodisasi va backpressure uchun `pause()/resume()` bilan ishlaydi. Rust'da shu oqim `read().await` ketma-ketligi: o'qimagan bo'lsangiz, OS bufer to'ladi va peer'ning yozishi sekinlashadi, ya'ni backpressure o'z-o'zidan. Bufer to'lgunga qadar "o'qish" vaqtini siz `.await` tartibida boshqarasiz.

Go'da `net.Conn.Read` blocking ko'rinishida yoziladi va goroutine uxlaydi, runtime esa pastda netpoller bilan thread'ni bo'shatadi. Kod ko'rinishi Rust'dagi `read().await` bilan deyarli bir xil, lekin Go'da `await` yozilmaydi va har chaqiruv potentsial yield nuqtasi. Rust'da yield nuqtalari faqat `.await` belgilangan joylarda, shuning uchun bloklovchi std chaqiruvlarini tasodifan aralashtirib yuborish ehtimoli bor.

## Xulosa

- `AsyncRead`/`AsyncWrite` past darajali `poll`-trait'lar, kundalik ishda `AsyncReadExt`/`AsyncWriteExt` metodlari ishlatiladi (ularni `use` qilish shart, aks holda E0599).
- `read` bufer hajmigacha bayt qaytaradi; `Ok(0)` (bufer bo'sh emas) stream yopilgani, tsikldan chiqish kerak. Ma'lumot bo'lmasa `read` await'da kutadi.
- TCP bayt oqimi: xabar chegarasi yo'q. Framing (qator oxiri yoki uzunlik prefiksi) protokolning vazifasi; `write_all` ishlating, `write` qisman yozishi mumkin.
- Bitta socket'dan bir vaqtda o'qish va yozish uchun `split`/`into_split` kerak, aks holda E0499. Yozish tomonini `shutdown()` bilan yopmasangiz, peer EOF ko'rmaydi.
- `std::net` async kodni bloklaydi, `tokio::net` task'ni Pending qilib thread'ni bo'shatadi.
- Generic `AsyncRead + AsyncWrite` funksiyalarni `tokio::io::duplex` bilan tarmoqsiz, tez va deterministik sinash mumkin.
