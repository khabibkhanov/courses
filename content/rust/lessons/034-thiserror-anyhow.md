---
n: 34
slug: thiserror-anyhow
title: "thiserror va anyhow: kutubxona va ilova uchun xatolar"
summary: "thiserror derive makrosi qo'lda yozilgan Display, Error va From kodini qanday almashtiradi (#[error], #[from], #[source], transparent), anyhow ilova kodida xatolarni qanday soddalashtiradi (Context, bail!, ensure!, downcast) va kutubxona bilan ilova uchun qaysi birini tanlash kerak."
duration: 45
sources:
  - id: thiserror
    note: "Crate hujjati, Details bo'limi: #[error] shorthand'lari, #[from] va #[source], source nomli maydon, transparent; thiserror public API'da ko'rinmasligi"
  - id: anyhow
    note: "Crate hujjati, Details bo'limi: anyhow::Result, Context va with_context, downcast_ref, backtrace (RUST_BACKTRACE va RUST_LIB_BACKTRACE), bail! va ensure! makroslari"
  - id: rust-std
    note: "std::error::Error trait'i: source() va Box<dyn Error> bilan konversiya; std::result::Result"
quiz:
  - q: "thiserror'da `#[derive(Error, Debug)]` enum'ining bitta variantiga `#[error(\"...\")]` yozilmadi. Natija?"
    options:
      - "Variant uchun xabar avtomatik variant nomidan olinadi"
      - "Kompilyatsiya xatosi: `missing #[error(\"...\")] display attribute`"
      - "Kompilyatsiya bo'ladi, lekin `Display` run vaqtida panic qiladi"
      - "Faqat ogohlantirish chiqadi, xabar bo'sh qatordan iborat bo'ladi"
    answer: 1
    explain: "thiserror `Display`ni faqat har bir variantda `#[error(...)]` bo'lsa generatsiya qiladi. Bitta variantda yo'q bo'lsa derive aniq xato beradi. Agar `Display`ni qo'lda yozmoqchi bo'lsangiz, hech bir variantga `#[error]` yozmaysiz va `impl Display`ni o'zingiz berasiz."
  - q: "`#[error(\"{0}\")] Io(#[from] std::io::Error)` va `#[error(transparent)] Io(#[from] std::io::Error)` orasidagi asosiy farq nima?"
    options:
      - "Farq yo'q: ikkalasi ham `Display` va `source()` uchun aynan bir xil kod yaratadi"
      - "`transparent` `#[from]` yaratadigan `From` implementatsiyasini o'chirib qo'yadi"
      - "`{0}` faqat tuple variantda, `transparent` esa faqat nomli maydonli variantda ishlaydi"
      - "`transparent` `Display` va `source()`ni to'g'ridan-to'g'ri ichki xatoga uzatadi"
    answer: 3
    explain: "`transparent` tashqi variantni ko'rinmas qiladi: Display ham, source() ham ichki xatonikidek. `#[error(\"{0}\")]` esa Display'ni ichkidan oladi, lekin `#[from]` tufayli source() ichki xatoni qaytaradi, ya'ni zanjirda bir xil matn ikki marta chiqadi."
  - q: "`fn run() -> anyhow::Result<()> { load_config()?; Ok(()) }` da `load_config` `Result<Config, ConfigError>` qaytaradi (`ConfigError` thiserror bilan yozilgan). Nima uchun `?` ishlaydi?"
    options:
      - "`ConfigError` `Error + Send + Sync + 'static`, anyhow bundayidan `From` beradi"
      - "`anyhow::Error` istalgan tipdan, hatto `Error` bo'lmaganidan ham `From` orqali yasaladi"
      - "`thiserror` derive'i `ConfigError` uchun `anyhow::Error`ga maxsus `From` yozib qo'yadi"
      - "Ishlamaydi: avval `impl From<ConfigError> for anyhow::Error` blokini qo'lda yozish kerak"
    answer: 0
    explain: "anyhow `impl<E: std::error::Error + Send + Sync + 'static> From<E> for anyhow::Error` beradi. Shuning uchun C-GOOD-ERR (Error + Send + Sync) talabi muhim: shu shartlarni bajarmagan tip `anyhow::Result` ichida `?` bilan ishlamaydi."
  - q: "`anyhow::Result<u32>` qaytaradigan `load()` ni kutubxona funksiyasi `fn start() -> Result<(), StartupError>` ichida `load()?` deb chaqirsak nima bo'ladi?"
    options:
      - "Kompilyatsiya bo'ladi: `anyhow::Error` istalgan xato tipiga o'zi aylanadi"
      - "Kompilyatsiya bo'ladi: xato `source()` sifatida `StartupError` ichiga o'raladi"
      - "E0277: `StartupError: From<anyhow::Error>` yo'q, `?` uni avtomatik o'gira olmaydi"
      - "E0308: `anyhow::Result` alohida enum, uni oddiy `Result` ichida ochib bo'lmaydi"
    answer: 2
    explain: "anyhow xato tipini yo'qotadi (type erasure): ichidagi aniq tip faqat `downcast_ref` bilan topiladi. `anyhow::Error` o'zi `std::error::Error`ni implementatsiya qilmaydi, shuning uchun uni kutubxonaning aniq xato tipiga avtomatik aylantirish yo'q. Shu sababli anyhow ilovaning yuqori qatlamida, kutubxona API'sida emas."
  - q: "`with_context(|| format!(\"...\"))` va `context(\"...\")` orasida qaysi holatda birinchisi afzal?"
    options:
      - "Matn statik literal bo'lsa: closure literal'ni binary'ga joylab, tezroq ishlaydi"
      - "Matn `format!` bilan qurilsa: closure faqat xatoda chaqiriladi"
      - "Hech qachon: compiler ikkalasida ham matnni faqat `Err` bo'lganda quradigan qiladi"
      - "Faqat `Option` ustida: `Result` uchun `with_context` metodi yo'q"
    answer: 1
    explain: "`context(x)` argumentni har doim, hatto muvaffaqiyatda ham tayyorlaydi. `with_context(|| ...)` closure'ni faqat `Err` bo'lganda chaqiradi, shuning uchun `format!` kabi qimmat matn muvaffaqiyatli yo'lda hisoblanmaydi. Statik literal uchun `context` yetarli."
  - q: "Servisingizdagi `ConfigError::Parse` ni `anyhow::Error` ichidan tekshirish kerak (qatorga qarab qaror qilish uchun). Nima qilasiz?"
    options:
      - "`err.to_string().contains(\"qatorda\")` bilan xabar matnini tekshiraman"
      - "`match err { ConfigError::Parse { .. } => .. }` deb to'g'ridan yozaman"
      - "`err.downcast_ref::<ConfigError>()` natijasi ustida `match` ishlataman"
      - "`err as ConfigError` bilan asl tipga o'girib, keyin variantni ajrataman"
    answer: 2
    explain: "anyhow xatolarni run vaqtida tur bo'yicha tekshirishga `downcast_ref` (va `downcast_mut`, `downcast`) bilan imkon beradi. Matn qidirish mo'rt, to'g'ridan-to'g'ri `match` va `as` esa tip yo'qolgani uchun ishlamaydi. Ko'p downcast kerak bo'lsa, bu belgi: shu joyda aniq xato tipi kerak, anyhow emas."
task:
  title: "Qo'lda yozilgan xatoni thiserror va anyhow bilan almashtirish"
  prompt: |
    `OrderError` 33-darsdagi usul bilan qo'lda yozilgan: `Display`, `Error::source` va `From<ParseIntError>`. Kod ishlaydi, lekin 35 qatorlik takror bor.

    Vazifa (kod `thiserror` va `anyhow` crate'lari bilan ishlaydi; Playground'da ikkalasi ham bor):
    - `OrderError`ni `thiserror::Error` derive bilan qayta yozing. Xabarlar bir xil qolsin. `BadQuantity` `#[from]` ishlatsin, qo'lda `impl Display`, `impl Error` va `impl From` bo'lmasin.
    - `process(text: &str) -> anyhow::Result<u32>` funksiyasini qo'shing: u `parse_quantity`ni chaqirib, xatoga `with_context` bilan `buyurtma "..." qayta ishlanmadi` kontekstini qo'shsin.
    - `main` har bir xatoni `{e:#}` formatida chiqarsin (zanjir bitta qatorda).
  lang: rust
  starter: |
    use std::fmt;
    use std::num::ParseIntError;

    #[derive(Debug)]
    enum OrderError {
        Empty,
        BadQuantity(ParseIntError),
        TooMany { requested: u32, max: u32 },
    }

    impl fmt::Display for OrderError {
        fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
            match self {
                OrderError::Empty => write!(f, "miqdor kiritilmagan"),
                OrderError::BadQuantity(_) => write!(f, "miqdor son emas"),
                OrderError::TooMany { requested, max } => {
                    write!(f, "{requested} dona so'raldi, ruxsat {max} gacha")
                }
            }
        }
    }

    impl std::error::Error for OrderError {
        fn source(&self) -> Option<&(dyn std::error::Error + 'static)> {
            match self {
                OrderError::BadQuantity(inner) => Some(inner),
                _ => None,
            }
        }
    }

    impl From<ParseIntError> for OrderError {
        fn from(e: ParseIntError) -> Self {
            OrderError::BadQuantity(e)
        }
    }

    fn parse_quantity(text: &str) -> Result<u32, OrderError> {
        if text.trim().is_empty() {
            return Err(OrderError::Empty);
        }
        let requested: u32 = text.trim().parse()?;
        if requested > 100 {
            return Err(OrderError::TooMany {
                requested,
                max: 100,
            });
        }
        Ok(requested)
    }

    fn main() {
        for text in ["", "5", "x", "500"] {
            match parse_quantity(text) {
                Ok(q) => println!("miqdor: {q}"),
                Err(e) => println!("xato: {e}"),
            }
        }
    }
  solution: |
    use anyhow::Context;
    use std::num::ParseIntError;
    use thiserror::Error;

    #[derive(Debug, Error)]
    enum OrderError {
        #[error("miqdor kiritilmagan")]
        Empty,
        #[error("miqdor son emas")]
        BadQuantity(#[from] ParseIntError),
        #[error("{requested} dona so'raldi, ruxsat {max} gacha")]
        TooMany { requested: u32, max: u32 },
    }

    fn parse_quantity(text: &str) -> Result<u32, OrderError> {
        if text.trim().is_empty() {
            return Err(OrderError::Empty);
        }
        let requested: u32 = text.trim().parse()?;
        if requested > 100 {
            return Err(OrderError::TooMany {
                requested,
                max: 100,
            });
        }
        Ok(requested)
    }

    fn process(text: &str) -> anyhow::Result<u32> {
        let quantity =
            parse_quantity(text).with_context(|| format!("buyurtma {text:?} qayta ishlanmadi"))?;
        Ok(quantity)
    }

    fn main() {
        for text in ["", "5", "x", "500"] {
            match process(text) {
                Ok(q) => println!("miqdor: {q}"),
                Err(e) => println!("xato: {e:#}"),
            }
        }
    }
  solutionNotes: |
    - `#[error("...")]` `Display`ni generatsiya qiladi, `{requested}` va `{max}` maydon nomlari bo'yicha interpolyatsiya qilinadi, shuning uchun `TooMany` uchun qo'lda `write!` kerak emas.
    - `#[from]` ikki ish qiladi: `impl From<ParseIntError> for OrderError` va `source()` ni shu maydonga bog'laydi. `parse()?` o'zgarmay ishlayveradi.
    - `parse_quantity` kutubxona qatlami (aniq xato tipi), `process` ilova qatlami (anyhow). `?` `OrderError`ni `anyhow::Error`ga o'zi aylantiradi, chunki `OrderError: Error + Send + Sync + 'static`.
    - `with_context(|| format!(...))` closure'ni faqat xato bo'lganda chaqiradi, shuning uchun muvaffaqiyatli buyurtmada `format!` ishlamaydi.
    - `{e:#}` zanjirni bitta qatorda `kontekst: xabar: sabab` ko'rinishida chiqaradi: kontekst, `OrderError` xabari va `ParseIntError` matni.
  checklist:
    - "`OrderError` `#[derive(Debug, Error)]` bilan yozilgan, qo'lda `impl Display`/`impl Error`/`impl From` yo'q"
    - "`BadQuantity` varianti `#[from] ParseIntError` ishlatadi"
    - "`process` `anyhow::Result<u32>` qaytaradi va `with_context` bilan kontekst qo'shadi"
    - "`main` xatoni `{e:#}` bilan chiqaradi va chiqish zanjirni ko'rsatadi"
    - "Xabar matnlari oldingi versiya bilan bir xil"
---

## Muammo

33-darsda to'g'ri yozilgan xato tipi uchta qismdan iborat edi: enum, `impl Display` va `impl Error` (`source()` bilan). Har bir yangi variant yana `match` shoxi, yana `source()` shoxi degani. `From` implementatsiyalari esa har biri alohida uch qator. Bu kod mexanik: undagi qaror bitta (xabar matni va qaysi maydon sabab ekani), qolgani takror. Takror xatoga ham olib keladi: yangi variant qo'shilganda `source()` shoxini unutish oson va zanjir jimgina uzilib qoladi.

Ikkinchi muammo teskari tomondan. Ilovaning yuqori qatlamida (main, HTTP handler, job runner) xato bilan aksariyat holda uchta ish qilinadi: kontekst qo'shish, log'ga yozish va foydalanuvchiga javob berish. U yerda `match` bilan har bir variantni ajratish kerak emas, kerak bo'lgani: "har qanday xato bo'lsa ham qaytar va yo'lda qayerda bo'lganini yoz". Buning uchun aniq tip ortiqcha og'irlik.

Bu ikki masalani ikki crate hal qiladi, ikkalasini ham David Tolnay yozgan. `thiserror` birinchisini: u 33-darsdagi qo'lda yozilgan kodni derive makrosi bilan generatsiya qiladi. `anyhow` ikkinchisini: u har qanday xatoni qabul qiladigan bitta tip va kontekst qo'shish vositalarini beradi. Qoida qisqa: kutubxona uchun `thiserror`, ilova uchun `anyhow`. Dars shu qoidaning ma'nosini va chegarasini ochadi. Versiyalar (2026-12-09): `thiserror = "2.0.21"`, `anyhow = "1.0.105"`.

## Asosiy g'oya

### thiserror: derive, boshqa hech narsa

`thiserror` hujjati asosiy fikrni boshida aytadi: u public API'da ko'rinmaydi. Siz qo'lda yozganingizga teng kod olasiz, shuning uchun qo'lda yozilgandan thiserror'ga o'tish yoki aksincha breaking change emas. Ya'ni kutubxonangiz foydalanuvchilari sizda `thiserror` borligini bilmaydi, ular faqat `std::error::Error`ni ko'radi. Bu derive'ni kutubxona uchun xavfsiz tanlov qiladi.

Asosiy atributlar:

- `#[error("...")]`: `Display`ni generatsiya qiladi. Xabar `write!` kabi ishlaydi va maydonlarga qisqa yozuv bor: `{var}` `self.var`ni, `{0}` `self.0`ni, `{var:?}` Debug ko'rinishini bildiradi. `Display` faqat har bir variantda `#[error]` bo'lsa generatsiya qilinadi.
- `#[from]`: `From<Manba>` implementatsiyasini generatsiya qiladi va shu maydonni `source()` qiladi. Variantda boshqa maydon bo'lmasligi kerak (faqat manba xato), aks holda `From` qanday to'ldirishni bilmaydi: 33-darsdagi "kontekst kerak bo'lsa `From` yetmaydi" qoidasi saqlanadi.
- `#[source]` yoki `source` deb nomlangan maydon: `source()`ni shu maydonga bog'laydi, lekin `From` yaratmaydi. Qo'shimcha maydonli variantlar (`path`, `line`) uchun mana shu.
- `#[error(transparent)]`: `Display` va `source()` to'liq ichki xatoga uzatiladi. Ichki xatoni "o'zgarishsiz o'tkazish" uchun, ayniqsa katta enum ichida `io::Error` kabi umumiy xatolarni qo'shganda.

Mana 33-darsdagi konfiguratsiya xatosi, endi `thiserror` bilan. Qo'lda yozilgan 25 qator to'rt atributga aylandi:

```rust
use std::io;
use std::num::ParseIntError;
use thiserror::Error;

#[derive(Debug, Error)]
enum ConfigError {
    #[error("konfiguratsiya o'qilmadi: {path}")]
    Read { path: String, source: io::Error },
    #[error("{line}-qatorda noto'g'ri son")]
    Parse { line: usize, source: ParseIntError },
    #[error("majburiy kalit yo'q: {0}")]
    Missing(&'static str),
}
```

`source` nomli maydon avtomatik `source()` ga bog'lanadi, shuning uchun `#[source]` yozish shart emas. `Missing` variantida manba yo'q, `source()` `None` qaytaradi. Xabar ichidagi `{path}` va `{line}` maydonlardan olinadi. `Display` va `source()` bo'linishi (33-dars) o'zgarmadi: `Display` bir daraja haqida, `source()` sababni beradi.

Derive xato ham tushunarli beradi. Agar variantlardan biriga `#[error]` yozmasangiz, kompilyatsiya shunday to'xtaydi:

```rust
use thiserror::Error;

#[derive(Debug, Error)]
enum SensorError {
    #[error("datchik {id} javob bermadi")]
    Offline {
        id: u32,
    },
    BadValue(f64),
}

fn main() {
    println!("{}", SensorError::Offline { id: 4 });
    let _ = SensorError::BadValue(1.0);
}
```

```text
error: missing #[error("...")] display attribute
 --> src/main.rs:7:5
  |
7 |     BadValue(f64),
  |     ^^^^^^^^^^^^^
```

### anyhow: bitta tip, kontekst, zanjir

`anyhow::Error` trait object'ga asoslangan umumiy xato tipi. Hujjat qoidani aytadi: `anyhow::Result<T>` (ya'ni `Result<T, anyhow::Error>`) ni har bir xato qaytarishi mumkin bo'lgan funksiyaning qaytish tipi qiling; ichida `std::error::Error`ni implementatsiya qilgan har qanday xatoni `?` bilan uzating. Shartlar: xato `Error + Send + Sync + 'static` bo'lishi kerak (shu sababdan 33-darsdagi C-GOOD-ERR talabi shunchaki odob emas).

Uchta asosiy vosita:

- `.context("...")` va `.with_context(|| ...)` (`||` closure, 41-dars: izoh matni faqat xato bo'lganda hisoblanadi): xatoga yuqori darajadagi izoh qo'shadi, asl xatoni sabab (`source`) sifatida saqlaydi. `Result` va `Option` ustida ishlaydi (`use anyhow::Context`).
- `bail!("...")` xatoni darhol qaytaradi (`return Err(anyhow!(...))`), `ensure!(shart, "...")` shart bajarilmasa `bail!` qiladi. Ikkalasi format satrini qabul qiladi.
- `err.downcast_ref::<T>()` ichidagi aniq tipni qaytaradi (yoki `None`). Shu orqali `match` kerak bo'lib qolgan joyda tipga qaytish mumkin.

`anyhow::Result<T, E = anyhow::Error>` ikkinchi parametr bilan ham ishlaydi. Ya'ni `use anyhow::Result;` qilib, `Result<T>` va `Result<T, ConfigError>` ikkalasini bir faylda yozish mumkin: bu pastdagi misolda ishlatilgan.

## Chuqurroq: ikki qatlam va xatoning uch ko'rinishi

To'liq misol ikki qatlamni birlashtiradi. Past qatlam (`load_config`) aniq `ConfigError` qaytaradi, yuqori qatlam (`start`) esa `anyhow` bilan kontekst qo'shadi va qo'shimcha tekshiruvlar qiladi:

```rust run
use anyhow::{Context, Result, bail, ensure};
use std::io;
use std::num::ParseIntError;
use thiserror::Error;

#[derive(Debug, Error)]
enum ConfigError {
    #[error("konfiguratsiya o'qilmadi: {path}")]
    Read { path: String, source: io::Error },
    #[error("{line}-qatorda noto'g'ri son")]
    Parse { line: usize, source: ParseIntError },
    #[error("majburiy kalit yo'q: {0}")]
    Missing(&'static str),
}

#[derive(Debug)]
struct Config {
    interval_sec: u32,
    max_speed: u32,
}

fn read_source(path: &str) -> Result<String, io::Error> {
    match path {
        "fleet.conf" => Ok("interval_sec=30\nmax_speed=110\n".to_string()),
        "wild.conf" => Ok("interval_sec=30\nmax_speed=300\n".to_string()),
        "fast.conf" => Ok("interval_sec=1\nmax_speed=110\n".to_string()),
        "broken.conf" => Ok("interval_sec=3o\nmax_speed=90\n".to_string()),
        "partial.conf" => Ok("interval_sec=30\n".to_string()),
        _ => Err(io::Error::new(io::ErrorKind::NotFound, "fayl topilmadi")),
    }
}

fn load_config(path: &str) -> Result<Config, ConfigError> {
    let text = read_source(path).map_err(|source| ConfigError::Read {
        path: path.to_string(),
        source,
    })?;
    let mut interval_sec = None;
    let mut max_speed = None;
    for (index, line) in text.lines().enumerate() {
        let Some((key, value)) = line.split_once('=') else {
            continue;
        };
        let number = value
            .trim()
            .parse::<u32>()
            .map_err(|source| ConfigError::Parse {
                line: index + 1,
                source,
            });
        match key.trim() {
            "interval_sec" => interval_sec = Some(number?),
            "max_speed" => max_speed = Some(number?),
            _ => {}
        }
    }
    Ok(Config {
        interval_sec: interval_sec.ok_or(ConfigError::Missing("interval_sec"))?,
        max_speed: max_speed.ok_or(ConfigError::Missing("max_speed"))?,
    })
}

fn start(path: &str) -> Result<Config> {
    let config =
        load_config(path).with_context(|| format!("{path} bilan servisni ishga tushirish"))?;
    ensure!(
        config.interval_sec >= 5,
        "interval_sec kamida 5 bo'lishi kerak, berilgan: {}",
        config.interval_sec
    );
    if config.max_speed > 130 {
        bail!("tezlik chegarasi juda baland: {}", config.max_speed);
    }
    Ok(config)
}

fn main() {
    for path in ["fleet.conf", "fast.conf", "wild.conf", "missing.conf"] {
        match start(path) {
            Ok(config) => println!("{path}: {config:?}"),
            Err(err) => {
                println!("--- {path}");
                println!("{err}");
                println!("{err:#}");
                println!("{err:?}");
            }
        }
    }
    if let Err(err) = start("broken.conf") {
        if let Some(ConfigError::Parse { line, .. }) = err.downcast_ref::<ConfigError>() {
            println!("downcast: {line}-qator");
        }
    }
}
```

```text
fleet.conf: Config { interval_sec: 30, max_speed: 110 }
--- fast.conf
interval_sec kamida 5 bo'lishi kerak, berilgan: 1
interval_sec kamida 5 bo'lishi kerak, berilgan: 1
interval_sec kamida 5 bo'lishi kerak, berilgan: 1
--- wild.conf
tezlik chegarasi juda baland: 300
tezlik chegarasi juda baland: 300
tezlik chegarasi juda baland: 300
--- missing.conf
missing.conf bilan servisni ishga tushirish
missing.conf bilan servisni ishga tushirish: konfiguratsiya o'qilmadi: missing.conf: fayl topilmadi
missing.conf bilan servisni ishga tushirish

Caused by:
    0: konfiguratsiya o'qilmadi: missing.conf
    1: fayl topilmadi
downcast: 1-qator
```

Chiqishni kuzating: `anyhow::Error` uch xil ko'rinishda chiqadi va farqini bilish kerak.

- `{err}` (Display): faqat eng tashqi xabar. `missing.conf` holatida `missing.conf bilan servisni ishga tushirish`: kontekst. Sabab yo'qoladi.
- `{err:#}` (alternate Display): butun zanjir bitta qatorda, `:` bilan ajratilgan. Log qatori uchun qulay.
- `{err:?}` (Debug): ko'p qatorli, `Caused by:` ro'yxati bilan. Aynan shu ko'rinish `fn main() -> anyhow::Result<()>` xatoni qaytarganda stderr'ga chiqadi. Agar `RUST_BACKTRACE=1` (yoki faqat xatolar uchun `RUST_LIB_BACKTRACE=1`) o'rnatilgan bo'lsa, anyhow backtrace'ni ham qo'shadi (hujjat: Rust 1.65 dan).

`ensure!` va `bail!` bilan hosil bo'lgan xatolarda kontekst yo'q va ichki sabab yo'q (zanjirda faqat bitta bo'g'in), shuning uchun uchala ko'rinish bir xil. Bu normal: ular o'zi bitta yangi xato.

`start`ning birinchi qatoridagi `.with_context(|| format!(...))` `ConfigError`ni `anyhow::Error`ga aylantiradi (u `Error + Send + Sync + 'static`) va ustiga kontekst qo'yadi. Eng pastda esa tip yo'qolmaydi: oxirgi blokda `err.downcast_ref::<ConfigError>()` `ConfigError::Parse`ni qaytarib topdi. Kontekst bo'lsa ham downcast ishlaydi: anyhow ichidagi xatoni ham, kontekst qatlamini ham topadi.

### main'dan anyhow::Result va Option ustida kontekst

`fn main() -> anyhow::Result<()>` yozilsa, xato `main`dan chiqqanda dastur uni `Error: ...` ko'rinishida, `{:?}` formatida stderr'ga yozadi va 1 bilan tugaydi. Shuning uchun alohida `report` funksiyasi kerak emas: Debug ko'rinish o'zi `Caused by:` ro'yxatini beradi. `.context(...)` `Option` ustida ham ishlaydi: `None` bo'lsa berilgan matn bilan xato yaratadi (32-darsdagi `ok_or` + `?` o'rniga):

```rust
use anyhow::{Context, Result};

fn read_interval(text: &str) -> Result<u32> {
    text.trim()
        .parse::<u32>()
        .with_context(|| format!("interval_sec qiymati {text:?} o'qilmadi"))
}

fn first_sensor(ids: &[u32]) -> Result<u32> {
    let id = ids.first().context("datchiklar ro'yxati bo'sh")?;
    Ok(*id)
}

fn main() -> Result<()> {
    println!("{}", read_interval("30")?);
    println!("{}", first_sensor(&[7, 9])?);
    println!("{:#}", first_sensor(&[]).unwrap_err());
    println!("{}", read_interval("3o")?);
    Ok(())
}
```

Dastur chiqishi (oxirgi uch qator stderr'ga yoziladi, exit kodi 1):

```text
30
7
datchiklar ro'yxati bo'sh
Error: interval_sec qiymati "3o" o'qilmadi

Caused by:
    invalid digit found in string
```

Uchinchi qator `unwrap_err()` bilan olingan xato: `Option` ustidagi `context` ichki xatosiz oddiy xabar yaratadi, shuning uchun `{:#}` bitta bo'g'inni chiqardi. To'rtinchi qator esa `main`ning o'zi: kontekst sarlavhada, asl sabab `Caused by:` ostida. Misol 32-darsdagi `Box<dyn Error>` bilan solishtirilsa farq shu: `Box<dyn Error>` bilan `main` faqat `Error: ParseIntError { kind: InvalidDigit }` chiqarardi, qaysi qiymat ekanini aytmasdi.

### Teskari yo'l yo'q

anyhow bir yo'nalishli: har qanday xato `anyhow::Error`ga aylanadi, aksincha emas. Birinchi sabab: tip yo'qotilgan (type erasure). Ikkinchi sabab: `anyhow::Error` o'zi `std::error::Error`ni implementatsiya qilmaydi. Buni compiler tasdiqlaydi:

```rust
fn requires_error<E: std::error::Error>(_: &E) {}

fn main() {
    let err = anyhow::anyhow!("datchik ulanmagan");
    requires_error(&err);
}
```

```text
error[E0277]: the trait bound `anyhow::Error: std::error::Error` is not satisfied
 --> src/main.rs:5:20
  |
5 |     requires_error(&err);
  |     -------------- ^^^^ the trait `std::error::Error` is not implemented for `anyhow::Error`
  |     |
  |     required by a bound introduced by this call
```

Natijada kutubxona funksiyasi anyhow qaytarsa va chaqiruvchi aniq xato tipini kutsa, ulanmaydi:

```rust
use anyhow::Result;
use thiserror::Error;

#[derive(Debug, Error)]
#[error("servis ishga tushmadi")]
struct StartupError;

fn load_settings() -> Result<u32> {
    Ok(30)
}

fn start() -> Result<(), StartupError> {
    let _interval = load_settings()?;
    Ok(())
}

fn main() {
    println!("{:?}", start());
}
```

```text
error[E0277]: `?` couldn't convert the error to `StartupError`
  --> src/main.rs:13:36
   |
12 | fn start() -> Result<(), StartupError> {
   |               ------------------------ expected `StartupError` because of this
13 |     let _interval = load_settings()?;
   |                     ---------------^ the trait `From<anyhow::Error>` is not implemented for `StartupError`
   |                     |
   |                     this can't be annotated with `?` because it has type `Result<_, anyhow::Error>`
```

Xato 32-darsdan tanish: `From<anyhow::Error>` yo'q. Yechim: `StartupError`ga `#[from] anyhow::Error` variantini qo'shish (u `source` sifatida ishlaydi) yoki funksiya ilova qatlamida bo'lsa o'zi `anyhow::Result` qaytarsin. Birinchisi kutubxona API'sini anyhow'ga bog'laydi, shuning uchun kutubxonada qilinmaydi.

### #[from] va transparent amalda

Variantlar uch xil turdagi xatolarni olib yurgan enum:

```rust run
use std::error::Error;
use std::io;
use std::num::ParseIntError;
use thiserror::Error;

#[derive(Debug, Error)]
enum IngestError {
    #[error("satrdagi son noto'g'ri")]
    Number(#[from] ParseIntError),
    #[error(transparent)]
    Io(#[from] io::Error),
    #[error("daraja {value} ruxsat etilgan {min}..={max} oralig'idan tashqarida")]
    Range { value: i64, min: i64, max: i64 },
}

fn parse_level(text: &str) -> Result<i64, IngestError> {
    let value: i64 = text.trim().parse()?;
    if !(0..=100).contains(&value) {
        return Err(IngestError::Range {
            value,
            min: 0,
            max: 100,
        });
    }
    Ok(value)
}

fn open_log() -> Result<(), IngestError> {
    let denied = io::Error::new(io::ErrorKind::PermissionDenied, "ruxsat yo'q");
    Err(denied.into())
}

fn show(err: &IngestError) {
    println!("{err}");
    let mut cause = err.source();
    while let Some(inner) = cause {
        println!("  sababi: {inner}");
        cause = inner.source();
    }
}

fn main() {
    for text in ["57", "5x", "140"] {
        match parse_level(text) {
            Ok(level) => println!("daraja: {level}"),
            Err(err) => show(&err),
        }
    }
    if let Err(err) = open_log() {
        show(&err);
    }
}
```

```text
daraja: 57
satrdagi son noto'g'ri
  sababi: invalid digit found in string
daraja 140 ruxsat etilgan 0..=100 oralig'idan tashqarida
ruxsat yo'q
```

`Number(#[from] ParseIntError)` xabarni (`satrdagi son noto'g'ri`) o'zi beradi, sababni `source()` orqali ko'rsatadi. `Io(#[from] io::Error)` esa `transparent`: Display to'g'ridan-to'g'ri `io::Error`ning matni (`ruxsat yo'q`), alohida qatlam yo'q. Shu sababli oxirgi qatorda `sababi:` ko'rinmaydi. `Range` varianti esa manba xatosiz, faqat maydonlar. `parse()?` va `denied.into()` ikkalasi ham `From` yordamida o'z variantiga tushadi.

## Misol: servis chegaralari

Qaysi qatlamga nima yoziladi. Servisning tuzilishi odatda shunday:

- **Domen va kutubxona modullari** (to'lov, konfiguratsiya, parser): `thiserror` bilan aniq enum yoki struct. Chaqiruvchi variantga qarab qaror qiladi (qayta urinish, rad etish, 4xx yoki 5xx).
- **Ilova qatlami** (`main`, job, handler): `anyhow::Result`. Bu yerda xatolar yig'iladi, kontekst qo'shiladi, log'ga yoziladi. Chaqiruvchi (operator) xabarni o'qiydi, kod emas.
- **HTTP chegarasi** (axum, 77-dars): bu yerda aniq tip yana kerak, chunki variantdan status kodi tanlanadi. Odatda handler xatosi `thiserror` bilan, ichki tafsilot esa `anyhow` bilan.

Bu bo'linishning mantiqiy asosi bitta: tip tizimi xato tafsilotini kimga ko'rsatishni hal qiladi. Aniq tip qaror qabul qiluvchi kod uchun, `anyhow` esa faqat odamga ko'rsatiladigan xato uchun. Agar anyhow xatosini `downcast_ref` bilan ko'p tekshirayotgan bo'lsangiz, bu belgi: shu joyda aniq tip kerak.

## Qachon qo'llamaslik kerak

- **Kutubxona API'sida anyhow.** Chaqiruvchi xatoni tip bo'yicha ajratolmaydi, `anyhow::Error` `std::error::Error`ni implementatsiya qilmaydi (yuqoridagi E0277), va kutubxonaning public imzosi anyhow versiyasiga bog'lanadi. Kutubxona uchun `thiserror` (yoki qo'lda).
- **Kichik, bitta variantli xato uchun thiserror ortiqcha.** Unit struct va `impl Display` ikki qator bo'lsa, qo'lda yozing: bog'liqlik qo'shmaslik ham qiymatga ega.
- **Xatoni ajratish kerak bo'lgan joyda anyhow.** HTTP handler `anyhow::Error` qaytarsa, status kodini tanlab bo'lmaydi. Chegarada aniq tip yoki `downcast_ref` kerak.
- **Kontekst o'rniga `Display`ga hamma narsani yozish.** Zanjir bor ekan, tashqi xabarda sababni takrorlamang. Kontekst "men nima qilayotgan edim" ni aytsin, sabab esa zanjirda qolsin.
- **Tez-tez xato qaytaradigan issiq yo'l.** `anyhow::Error` yaratilganda heap'da joy ajratiladi, backtrace yoqilgan bo'lsa u ham to'planadi. Xato kamdan-kam bo'ladigan joyda bu sezilmaydi, lekin xato oddiy holat bo'lgan yo'lda (masalan, har soniyada minglab buyurtmani rad etuvchi tekshiruv) yengil enum yaxshiroq. Qaror uchun taxmin emas, o'lchov kerak (85-dars).

## Boshqa tillar bilan: Go va TypeScript

Go'da `fmt.Errorf("start %s: %w", path, err)` aynan `anyhow`ning `.context()`iga to'g'ri keladi: o'rash va zanjir. `errors.As(err, &target)` esa `downcast_ref::<T>()`ga mos. Farqi: Go'da bu qo'lda yoziladi va unutish mumkin, anyhow'da `.context(...)` method chain'ning bir qismi va `?` bilan birga yoziladi.

TypeScript'da `new Error(message, { cause })` zanjirni beradi, lekin `catch (e)` da `e` istalgan tip bo'lishi mumkin (`unknown`), shuning uchun har safar `instanceof` tekshiruvi kerak. `thiserror` bilan bu darajadagi tafsilot kompilyatsiya vaqtida tekshiriladi: variant ro'yxati tipda.

## Xulosa

- `thiserror` qo'lda yozilgan `Display`, `Error` va `From` kodini derive bilan generatsiya qiladi; public API'da ko'rinmaydi, shuning uchun kutubxona uchun xavfsiz.
- `#[error("...")]` xabarni, `#[from]` konversiya va source'ni, `source` maydon nomi yoki `#[source]` zanjirni, `transparent` ichki xatoga to'liq uzatishni beradi.
- `anyhow::Result` va `?` har qanday `Error + Send + Sync + 'static` xatoni qabul qiladi; `.context`/`.with_context` va `bail!`/`ensure!` ilova kodini qisqartiradi.
- `anyhow::Error` uch ko'rinishda chiqadi: `{e}` tashqi xabar, `{e:#}` bir qatorli zanjir, `{e:?}` ko'p qatorli `Caused by:`.
- anyhow'dan aniq tipga avtomatik qaytib bo'lmaydi (`From<anyhow::Error>` yo'q, `anyhow::Error` `Error`ni implementatsiya qilmaydi). Kutubxona API'si uchun `thiserror`, ilova qatlami uchun `anyhow`.
- Aniq xato bo'yicha qaror qabul qilinadigan joyda tip kerak: ko'p `downcast_ref` kerak bo'lsa, shu qatlamni `thiserror` bilan qayta yozing.
