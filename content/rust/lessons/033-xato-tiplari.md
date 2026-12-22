---
n: 33
slug: xato-tiplari
title: "O'z xato tiplaringiz: enum, Error trait va source zanjiri"
summary: "String o'rniga o'z xato tipi nima uchun kerak, std::error::Error trait'i nimalarni talab qiladi (Debug, Display, source), enum bilan struct orasida qanday tanlanadi, source zanjiri qanday quriladi va o'qiladi, Box<dyn Error> va downcast_ref."
duration: 45
sources:
  - id: rust-std
    note: "std::error::Error trait hujjati: Debug va Display supertrait'lari, source(), xato xabari uslubi (kichik harf, oxirgi tinish belgisiz), source yoki Display'da bo'lishi, ikkalasida emas; downcast_ref; io::Error::new"
  - id: api-guidelines
    note: "Interoperability bo'limi, C-GOOD-ERR: xato tiplari Error, Send va Sync'ni implementatsiya qilsin, () xato tipi sifatida ishlatilmasin"
  - id: rust-book
    note: "9-bob (Error Handling) va 18.2 (trait object'lar): dyn Error qutisi"
quiz:
  - q: "`impl std::error::Error for SensorOffline {}` yozildi, lekin struct'da faqat `#[derive(Debug)]` bor. Natija?"
    options:
      - "Kompilyatsiya bo'ladi: `Error`ning metodlari default, boshqa talab yo'q"
      - "E0277: `Display` yo'q, `Error` trait'i esa `Debug + Display`ni talab qiladi"
      - "Kompilyatsiya bo'ladi, lekin `source()` `Display` topolmay run vaqtida panic beradi"
      - "E0046: `description` va `source` metodlarini qo'lda implementatsiya qilish shart"
    answer: 1
    explain: "Error trait'i Debug va Display supertrait'larini talab qiladi. Debug derive orqali bor, Display esa qo'lda yoziladi. Error'ning metodlari (source va boshqalar) default'ga ega, shuning uchun bo'sh `impl Error for T {}` yetarli, lekin faqat ikkala supertrait bo'lsa."
  - q: "Quyidagilardan qaysi biri `Display` xabari uchun std hujjatidagi uslubga mos?"
    options:
      - "`\"Konfiguratsiya O'QILMADI: fleet.conf!\"`"
      - "`\"Error: Konfiguratsiya o'qilmadi (fleet.conf).\"`"
      - "`\"KONFIGURATSIYA_O'QILMADI: FLEET.CONF\"`"
      - "`\"konfiguratsiya o'qilmadi: fleet.conf\"`"
    answer: 3
    explain: "Xato xabarlari odatda qisqa, kichik harfli va oxirida tinish belgisiz yoziladi. Sabab: xabar ko'pincha boshqa xabarga ulanadi (`kontekst: sabab`), `Error:` prefiksini esa chiqaruvchi (main, logger) o'zi qo'shadi."
  - q: "`ConfigError::Parse` ichida `source: ParseIntError` bor va `Display` xabarida `{source}` ham chiqarilyapti, `source()` esa `Some(source)` qaytaryapti. Zanjir chiqaradigan `report` funksiyasi bilan nima bo'ladi?"
    options:
      - "Hech narsa: matn bir marta chiqadi, chunki zanjir takroriy xabarni o'tkazib yuboradi"
      - "Kompilyatsiya xatosi: `source` `Display`da ishlatilgach, `source()`ga berib bo'lmaydi"
      - "Sabab matni ikki marta chiqadi: tashqi xato xabarida va yana zanjirda"
      - "Zanjir bo'sh qoladi: `Display`da ishlatilgan sabab `source()`dan qaytmaydi"
    answer: 2
    explain: "std hujjati: o'ralgan xato yo tashqi xatoning `source()`i orqali qaytariladi, yo `Display`da chiqariladi, ikkalasida emas. Aks holda zanjirni bosib chiqaradigan kod (report, logger) bir xil matnni takrorlaydi."
  - q: "Funksiya `Result<u32, ConfigError>` qaytaradi, ichida `text.parse::<u32>()` bor va xato maydon raqamini (line) ham saqlashi kerak. `?` bilan to'g'ridan-to'g'ri ishlatish nega yetarli emas?"
    options:
      - "`?` faqat `From::from(e)` chaqiradi: u qaysi qatorligini bilmaydi"
      - "`?` `From<ParseIntError>`ni ishlata olmaydi: bu implementatsiyani std band qilgan"
      - "`?` xatoni avval `Box<dyn Error>`ga o'raydi, undan `ConfigError`ga qaytish yo'li yo'q"
      - "`parse` `Option` qaytaradi, shuning uchun `?` xato sababini umuman saqlay olmaydi"
    answer: 0
    explain: "`?` konversiyani `From<E>` orqali qiladi: u faqat manba xatoni ko'radi. Qo'shimcha ma'lumot (qator, fayl yo'li, mashina raqami) kerak bo'lsa, `map_err` bilan variant qo'lda quriladi. `From` kontekstsiz, bir ma'noli o'tishlar uchun mos."
  - q: "`let boxed: Box<dyn Error> = Box::new(ConfigError::Missing(\"k\"));` berilgan. Ichidagi aniq tipga qanday yetish mumkin?"
    options:
      - "`*boxed as ConfigError`: `as` trait object'ni asl tipiga qaytaradi"
      - "`match *boxed { ConfigError::Missing(k) => .. }`: pattern tipni o'zi aniqlaydi"
      - "`boxed.downcast_ref::<ConfigError>()`: `Option` qaytaradi"
      - "Mumkin emas: `Box<dyn Error>`ga o'ralganda asl tip haqidagi ma'lumot butunlay yo'qoladi"
    answer: 2
    explain: "`dyn Error + 'static` uchun `downcast_ref`, `downcast_mut` va `Box::downcast` bor. Ular run vaqtida tipni tekshiradi. `as` bunday konversiyani qila olmaydi, `match` esa trait object tipiga pattern qo'llay olmaydi."
  - q: "Kutubxona `pub fn parse(line: &str) -> Result<Reading, ()>` e'lon qildi. API Guidelines nima deydi?"
    options:
      - "Bu ma'qul: xato haqida aytadigan ma'lumot bo'lmasa, `()` eng yengil va yetarli tanlov"
      - "`()` xato tipi bo'lmasin: u `Error` emas; ma'lumotsiz bo'lsa ham unit struct yozing"
      - "`()` o'rniga `bool` qaytaring: `false` xatoni aniqroq va arzonroq bildiradi"
      - "`()` o'rniga `Box<str>` qaytaring: matnli xato `std::error::Error`ni bajaradi"
    answer: 1
    explain: "C-GOOD-ERR: `()` Error ham Display ham emas, foydalanuvchi o'z xabarini yozishga majbur, `unwrap` qilsa Debug ma'nosiz, `From<()>` ma'noli emas. Ma'lumotsiz xato ham `struct ParseError;` ko'rinishida bo'lsin va Error/Display implementatsiyasi bilan kelsin."
task:
  title: "String xatolarni DistanceError enum'iga almashtirish"
  prompt: |
    Safar masofalarini yig'uvchi funksiya hozir hamma xatoni `String` qaytaradi. `main` esa xabarni qidirib qaror qilishi kerak bo'lsa, matnni tekshirishga majbur bo'ladi: bu mo'rt.

    Vazifa:
    - `DistanceError` enum'ini yozing: `Empty` (ro'yxat bo'sh), `Invalid { index: usize, source: ParseIntError }` (qaysi tartib raqamli masofa son emas; `index` 1 dan boshlanadi) va `TooLong { total: u32 }` (jami 1000 km dan ortiq).
    - `Display` implementatsiya qiling (kichik harf, tinish belgisiz oxiri) va `Error`: `Invalid` uchun `source()` o'ralgan `ParseIntError`ni qaytarsin, qolganlari `None`.
    - `Invalid` xabarida sababni takrorlamang: u faqat `source()` orqali ko'rinsin.
    - `total_distance` `Result<u32, DistanceError>` qaytarsin.
    - `main` xatoni `Display` bilan chiqarsin, so'ng `source()` zanjirini aylanib chiqsin va `TooLong` bo'lsa qo'shimcha maslahat qatorini bossin (`matches!` bilan, matn tekshirmasdan).
  lang: rust
  starter: |
    fn parse_distance(raw: &str) -> Result<u32, String> {
        raw.trim().parse::<u32>().map_err(|e| e.to_string())
    }

    fn total_distance(parts: &[&str]) -> Result<u32, String> {
        if parts.is_empty() {
            return Err("empty".to_string());
        }
        let mut total = 0;
        for part in parts {
            total += parse_distance(part)?;
        }
        if total > 1000 {
            return Err(format!("too long: {total}"));
        }
        Ok(total)
    }

    fn main() {
        let trips: [&[&str]; 4] = [&["120", "80"], &["120", "x"], &[], &["900", "200"]];
        for parts in trips {
            match total_distance(parts) {
                Ok(total) => println!("jami: {total} km"),
                Err(msg) => println!("xato: {msg}"),
            }
        }
    }
  solution: |
    use std::error::Error;
    use std::fmt;
    use std::num::ParseIntError;

    #[derive(Debug)]
    enum DistanceError {
        Empty,
        Invalid { index: usize, source: ParseIntError },
        TooLong { total: u32 },
    }

    impl fmt::Display for DistanceError {
        fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
            match self {
                DistanceError::Empty => write!(f, "masofalar ro'yxati bo'sh"),
                DistanceError::Invalid { index, .. } => write!(f, "{index}-masofa son emas"),
                DistanceError::TooLong { total } => {
                    write!(f, "jami masofa {total} km, chegara 1000 km")
                }
            }
        }
    }

    impl Error for DistanceError {
        fn source(&self) -> Option<&(dyn Error + 'static)> {
            match self {
                DistanceError::Invalid { source, .. } => Some(source),
                _ => None,
            }
        }
    }

    fn total_distance(parts: &[&str]) -> Result<u32, DistanceError> {
        if parts.is_empty() {
            return Err(DistanceError::Empty);
        }
        let mut total = 0;
        for (i, part) in parts.iter().enumerate() {
            let km = part
                .trim()
                .parse::<u32>()
                .map_err(|source| DistanceError::Invalid {
                    index: i + 1,
                    source,
                })?;
            total += km;
        }
        if total > 1000 {
            return Err(DistanceError::TooLong { total });
        }
        Ok(total)
    }

    fn main() {
        let trips: [&[&str]; 4] = [&["120", "80"], &["120", "x"], &[], &["900", "200"]];
        for parts in trips {
            match total_distance(parts) {
                Ok(total) => println!("jami: {total} km"),
                Err(err) => {
                    println!("xato: {err}");
                    let mut cause = err.source();
                    while let Some(inner) = cause {
                        println!("  sababi: {inner}");
                        cause = inner.source();
                    }
                    if matches!(err, DistanceError::TooLong { .. }) {
                        println!("  maslahat: safarni ikkiga bo'ling");
                    }
                }
            }
        }
    }
  solutionNotes: |
    - `Display` faqat odam o'qiydigan xabar beradi; `Invalid` xabarida `source` matni yo'q, u `source()` orqali zanjirda chiqadi. Shunday qilib sabab bir marta ko'rinadi (std hujjati: yo `source()`, yo `Display`, ikkalasi emas).
    - `index` `enumerate()` dan keladi (0 dan), xabar uchun `i + 1`. Qo'shimcha kontekst bo'lgani uchun `?` ning `From`i yetmaydi: `map_err` bilan `Invalid` qo'lda quriladi.
    - `source()` ichidagi `_ => None` default bilan bir xil, lekin `Invalid` uchun javob qaytarilishi ochiq ko'rinadi.
    - `matches!(err, DistanceError::TooLong { .. })` xato turini matn qidirmasdan, tip bo'yicha ajratadi: xabar matni o'zgarsa ham mantiq buzilmaydi.
    - Chiqish: `jami: 200 km`, `2-masofa son emas` va sababi, `masofalar ro'yxati bo'sh`, `jami masofa 1100 km, chegara 1000 km` va maslahat.
  checklist:
    - "`DistanceError` enum'i uchta variantga ega va `Debug`ni derive qiladi"
    - "`Display` va `Error` implementatsiya qilingan, `Invalid::source()` `Some(source)` qaytaradi"
    - "`Display` xabarida `source` matni takrorlanmagan"
    - "`total_distance` `Result<u32, DistanceError>` qaytaradi, `Invalid` `map_err` bilan quriladi"
    - "`main` `source()` zanjirini aylanadi va `TooLong`ni `matches!` bilan aniqlaydi"
---

## Muammo

32-darsda xatoni `String` bilan qaytarish uzoqqa bormasligini ko'rdik. `String` xato ikkita narsani yo'qotadi. Birinchisi: tuzilma. Chaqiruvchi "bu to'lov rad etildi" va "bu tarmoq uzildi" ni farqlashi kerak, chunki birida qayta urinish mumkin, ikkinchisida yo'q. `String`da farq faqat matn ichida yashaydi, `if msg.contains("timeout")` kabi tekshiruv esa xabar o'zgarsa jimgina buziladi. Ikkinchisi: sabab. "Konfiguratsiya o'qilmadi" xabari ortida `fayl topilmadi` yotadi. `String`ga ikkalasini sig'dirsak, ularni ajratib bo'lmaydi.

Go bu masalani `errors.Is`/`errors.As` va `%w` bilan hal qiladi. TypeScript'da `class ConfigError extends Error { cause }` yoziladi. Rust'da shu vazifa uchun standart kutubxonada bitta trait bor: `std::error::Error`. Bu dars uni qanday implementatsiya qilishni, xato tipini enum yoki struct sifatida qanday loyihalashni va `source()` zanjirini qanday o'qishni ko'rsatadi. Keyingi dars (34-dars) shu kodning katta qismini `thiserror` bilan avtomatlashtiradi, shuning uchun avval qo'lda yozilganini tushunish kerak.

## Asosiy g'oya

### Error trait'i nimani talab qiladi

`Error` trait'ining e'loni ikki supertrait'dan iborat: `Error: Debug + Display`. Bu `Error` bo'lish uchun tip o'zini ikki usulda tasvirlay olishi kerakligini bildiradi: `Debug` dasturchi uchun (derive bilan olinadi), `Display` esa odam o'qiydigan xabar uchun (qo'lda yoziladi). Trait'ning o'z metodlari default'ga ega, shuning uchun eng sodda holat bo'sh `impl`. Agar `Display` yo'q bo'lsa, kod kompilyatsiya bo'lmaydi:

```rust
use std::error::Error;

#[derive(Debug)]
struct SensorOffline {
    id: u32,
}

impl Error for SensorOffline {}

fn main() {
    let e = SensorOffline { id: 4 };
    println!("{e:?}");
}
```

```text
error[E0277]: `SensorOffline` doesn't implement `std::fmt::Display`
  --> a.rs:8:16
   |
 8 | impl Error for SensorOffline {}
   |                ^^^^^^^^^^^^^ unsatisfied trait bound
   |
help: the trait `std::fmt::Display` is not implemented for `SensorOffline`
  --> a.rs:4:1
   |
 4 | struct SensorOffline {
   | ^^^^^^^^^^^^^^^^^^^^
note: required by a bound in `std::error::Error`
  --> $RUSTLIB/core/src/error.rs:59:26
   |
59 | pub trait Error: Debug + Display {
   |                          ^^^^^^^ required by this bound in `Error`
```

Xato aniq: pastdagi `note` supertrait'ning e'lonini ko'rsatyapti (`pub trait Error: Debug + Display`). Bu 24-darsdagi qoida: supertrait'ni implementatsiya qilmagan tip sub-trait'ni ham implementatsiya qila olmaydi. Eslatma: `Error` 1.81 dan `core`da ham bor, ya'ni `no_std` kodda ham ishlatsa bo'ladi.

`Display`ni to'g'ri yozing:

```rust
use std::error::Error;
use std::fmt;

#[derive(Debug)]
struct SensorOffline {
    id: u32,
}

impl fmt::Display for SensorOffline {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "{} raqamli datchik javob bermayapti", self.id)
    }
}

impl Error for SensorOffline {}

fn main() {
    let e = SensorOffline { id: 4 };
    println!("{e}");
    println!("{e:?}");
}
```

Bu kod kompilyatsiya bo'ladi va xabarni ikki ko'rinishda chiqaradi: `Display` (`4 raqamli datchik javob bermayapti`) va `Debug` (`SensorOffline { id: 4 }`).

### Xabar uslubi

std hujjati xato xabari haqida aniq yozadi: odatda qisqa, kichik harfli jumla, oxirida tinish belgisiz. Sabab amaliy: xabarlar bir-biriga ulanadi. Chiqaruvchi `Error: {xabar}` yoki `{kontekst}: {xabar}` deb yozadi. Agar xabar o'zi katta harf bilan boshlansa va nuqta bilan tugasa, ulangan satr xunuk chiqadi: `konfiguratsiya o'qilmadi: Fayl topilmadi.`. Shuning uchun `"fayl topilmadi"` to'g'ri, `"Fayl topilmadi!"` noto'g'ri.

### source(): sabab zanjiri

Xato ko'pincha boshqa xatoning natijasi. Yuqori sathdagi modul "konfiguratsiya o'qilmadi" deydi, past sath "fayl topilmadi" deydi. `Error::source()` shu bog'lanishni ifodalaydi: u `Option<&(dyn Error + 'static)>` qaytaradi, default `None`. Xato boshqa xatoni o'rasa, `source()` ichkaridagisini qaytaradi va zanjir hosil bo'ladi. Chaqiruvchi uni aylanib o'tadi:

```rust
use std::error::Error;

fn report(err: &dyn Error) {
    println!("xato: {err}");
    let mut cause = err.source();
    while let Some(inner) = cause {
        println!("  sababi: {inner}");
        cause = inner.source();
    }
}
```

Bu funksiyaning o'zi 34-darsdagi `anyhow` chiqishining oddiy ko'rinishi: har bir xato bir qatorga, ichkaridagisi chuqurroq qatorga.

Bu yerda std'ning muhim qoidasi bor. Hujjat aytadi: o'ralgan xato yo tashqi xatoning `source()` orqali qaytarilishi, yo tashqi xatoning `Display`ida chiqarilishi kerak, ikkalasida emas. Sabab: agar ikkalasi bo'lsa, yuqoridagi `report` funksiyasi bir xil matnni ikki marta chiqaradi. Qoidaga amal qilsangiz, `Display` faqat "bu darajada nima bo'ldi" ni aytadi, sabablar zanjirda ko'rinadi.

## Chuqurroq: enum yoki struct, From yoki map_err

### Enum: har bir muvaffaqiyatsizlik turi o'z varianti

Ko'p manbali funksiya uchun eng tabiiy shakl enum. Har bir variant bitta muvaffaqiyatsizlik turi va faqat unga tegishli ma'lumotni olib yuradi. Mana konfiguratsiya o'qish misoli: fayl o'qilmasligi, qatorda noto'g'ri son va majburiy kalit yo'qligi. To'liq dastur:

```rust run
use std::error::Error;
use std::fmt;
use std::io;
use std::num::ParseIntError;

#[derive(Debug)]
enum ConfigError {
    Read { path: String, source: io::Error },
    Parse { line: usize, source: ParseIntError },
    Missing(&'static str),
}

impl fmt::Display for ConfigError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            ConfigError::Read { path, .. } => write!(f, "konfiguratsiya o'qilmadi: {path}"),
            ConfigError::Parse { line, .. } => write!(f, "{line}-qatorda noto'g'ri son"),
            ConfigError::Missing(key) => write!(f, "majburiy kalit yo'q: {key}"),
        }
    }
}

impl Error for ConfigError {
    fn source(&self) -> Option<&(dyn Error + 'static)> {
        match self {
            ConfigError::Read { source, .. } => Some(source),
            ConfigError::Parse { source, .. } => Some(source),
            ConfigError::Missing(_) => None,
        }
    }
}

#[derive(Debug)]
struct Config {
    interval_sec: u32,
    max_speed: u32,
}

fn read_source(path: &str) -> Result<String, io::Error> {
    match path {
        "fleet.conf" => Ok("interval_sec=30\nmax_speed=110\n".to_string()),
        "broken.conf" => Ok("interval_sec=3o\n".to_string()),
        "partial.conf" => Ok("interval_sec=30\n".to_string()),
        _ => Err(io::Error::new(io::ErrorKind::NotFound, "fayl topilmadi")),
    }
}

fn parse_config(text: &str) -> Result<Config, ConfigError> {
    let mut interval_sec = None;
    let mut max_speed = None;
    for (index, line) in text.lines().enumerate() {
        let Some((key, value)) = line.split_once('=') else {
            continue;
        };
        let number = || {
            value
                .trim()
                .parse::<u32>()
                .map_err(|source| ConfigError::Parse {
                    line: index + 1,
                    source,
                })
        };
        match key.trim() {
            "interval_sec" => interval_sec = Some(number()?),
            "max_speed" => max_speed = Some(number()?),
            _ => {}
        }
    }
    Ok(Config {
        interval_sec: interval_sec.ok_or(ConfigError::Missing("interval_sec"))?,
        max_speed: max_speed.ok_or(ConfigError::Missing("max_speed"))?,
    })
}

fn load_config(path: &str) -> Result<Config, ConfigError> {
    let text = read_source(path).map_err(|source| ConfigError::Read {
        path: path.to_string(),
        source,
    })?;
    parse_config(&text)
}

fn report(err: &dyn Error) {
    println!("xato: {err}");
    let mut cause = err.source();
    while let Some(inner) = cause {
        println!("  sababi: {inner}");
        cause = inner.source();
    }
}

fn assert_error_bounds<E: Error + Send + Sync + 'static>() {}

fn main() {
    assert_error_bounds::<ConfigError>();
    for path in ["fleet.conf", "missing.conf", "broken.conf", "partial.conf"] {
        match load_config(path) {
            Ok(config) => println!(
                "{path}: har {} soniyada, tezlik chegarasi {}",
                config.interval_sec, config.max_speed
            ),
            Err(ConfigError::Missing(key)) => println!("{path}: {key} yo'q, default ishlatiladi"),
            Err(err) => report(&err),
        }
    }

    let boxed: Box<dyn Error> = Box::new(ConfigError::Missing("max_speed"));
    if let Some(ConfigError::Missing(key)) = boxed.downcast_ref::<ConfigError>() {
        println!("downcast: {key}");
    }
}
```

```text
fleet.conf: har 30 soniyada, tezlik chegarasi 110
xato: konfiguratsiya o'qilmadi: missing.conf
  sababi: fayl topilmadi
xato: 1-qatorda noto'g'ri son
  sababi: invalid digit found in string
partial.conf: max_speed yo'q, default ishlatiladi
downcast: max_speed
```

Kodda `let number = || { ... }` closure (41-dars): `value` va `index`ni o'z muhitidan oladigan nomsiz funksiya; `text.lines().enumerate()` esa iterator (42-dars) bo'lib, `(tartib raqami, qator)` juftliklarini beradi. Bu dasturda bir nechta qaror ma'noli.

**Maydonlar nomli.** `Read { path, source }` va `Parse { line, source }` struct-variantlar: `source` maydon nomi odatiy va `Display`da `..` bilan e'tiborsiz qoldiriladi. Maydon nomi `source` bo'lishi shart emas, lekin bu nom `thiserror`da maxsus ma'noga ega (34-dars), shuning uchun hozirdan shu nomni qo'ygan ma'qul.

**`Display` va `source()` ishni bo'lishadi.** `Read` xabari yo'lni aytadi (`missing.conf`), nimaga o'qilmaganini esa `io::Error` aytadi va u `source()` orqali chiqadi. `Parse` xabari qator raqamini aytadi, sabab (`invalid digit found in string`) zanjirda.

**`From` emas, `map_err`.** 32-darsda `?` uchun `From` yozgan edik. Bu yerda `From<ParseIntError>` yozib bo'lmaydi, chunki `Parse` varianti `line` maydonini ham talab qiladi: `From::from(e)` faqat xatoning o'zini oladi va qator raqamini bilmaydi. Shuning uchun `map_err(|source| ConfigError::Parse { line: index + 1, source })`. Qoida: kontekstsiz, bir ma'noli o'tish bo'lsa `From`, qo'shimcha ma'lumot kerak bo'lsa `map_err`.

**Chaqiruvchi tur bo'yicha tanlaydi.** `main`dagi `match` `Missing`ni alohida ushlaydi (default ishlatadi) va qolgan xatolarni `report` bilan chiqaradi. `String` xatolarda bu mumkin emas edi. `downcast_ref` esa `Box<dyn Error>` ichidan aniq tipga qaytishning yo'li: u `Option<&ConfigError>` qaytaradi va tip mos kelmasa `None`. `dyn Error + 'static` talabi shuning uchun trait object'larda ko'p uchraydi.

`assert_error_bounds::<ConfigError>()` chaqiruvi kompilyatsiya vaqtida `ConfigError: Error + Send + Sync + 'static` ekanini tekshiradi. API Guidelines (C-GOOD-ERR) xato tiplari `Send` va `Sync` bo'lishini talab qiladi: aks holda xatoni thread orasida uzatib bo'lmaydi (`thread::spawn` natijasida) va `Arc` orqali ulashib bo'lmaydi. Agar enum ichiga `Rc<...>` qo'shsangiz, shu funksiya chaqiruvi kompilyatsiya xatosi beradi, va bu aynan kerakli xabar.

### Struct: xato turi yashirin

Hamma ma'lumot ochiq bo'lishi shart emas. Standart kutubxonaning `io::Error`i shunday: u struct, ichki ko'rinishi yopiq, tur `kind()` metodi orqali (`io::ErrorKind` enum'i) olinadi. Bu kutubxona uchun foydali: ichki tuzilmani o'zgartirsangiz (variant qo'shsangiz), chaqiruvchi kodi buzilmaydi. Public enum esa variant qo'shilganda `match` ni buzadi (bu mavzu 37-darsda `#[non_exhaustive]` bilan qaytariladi). Qoida: ilova ichidagi xato uchun enum qulay, keng ko'lamli kutubxonaning umumiy xatosi uchun yopiq struct va `kind()` ko'rib chiqing.

Ma'lumotsiz xato ham o'z tipiga ega bo'lsin. API Guidelines `()`ni xato tipi sifatida ishlatmaslikni aytadi: u `Error` ham, `Display` ham emas, `Debug` chiqishi ma'nosiz, `From<()>` esa semantik jihatdan bema'ni. Ma'lumot ko'tarmaydigan holatda ham unit struct yozing: `struct ParseError;`, `Display` va `Error` bilan.

### Result alias va Box<dyn Error> chegarasi

Bir modul ichida ko'p funksiya bir xil xato tipini qaytarsa, `Result<T, ConfigError>` takror yoziladi. Standart kutubxona bu uchun naqsh ko'rsatadi: `std::io::Result<T>` aslida `Result<T, io::Error>`ning qisqa nomi. O'z modulingizda ham shunday qilinadi: `type Result<T> = std::result::Result<T, MyError>;`. Faqat bir narsaga ehtiyot bo'ling: shu fayl ichida `Result` endi sizning aliasingiz, shuning uchun standart `Result`ni kerak bo'lsa `std::result::Result` deb to'liq yozasiz.

Alias bilan chegara tipi o'rtasidagi o'tish ham ko'rinadi. Modul ichida aniq tip, ilovaning yuqori sathida `Box<dyn Error>`. `?` bu o'tishni o'zi qiladi, chunki `Error`ni implementatsiya qilgan har qanday tip `Box<dyn Error>`ga `From` orqali aylanadi. Tur kerak bo'lsa `downcast_ref` qaytaradi:

```rust run
use std::error::Error;
use std::fmt;

#[derive(Debug)]
struct LimitError {
    limit: u32,
}

impl fmt::Display for LimitError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "tezlik {} km/soat chegarasidan oshdi", self.limit)
    }
}

impl Error for LimitError {}

type Result<T> = std::result::Result<T, LimitError>;

fn check_speed(speed: u32) -> Result<u32> {
    if speed > 130 {
        Err(LimitError { limit: 130 })
    } else {
        Ok(speed)
    }
}

fn run() -> std::result::Result<(), Box<dyn Error>> {
    check_speed(90)?;
    check_speed(150)?;
    Ok(())
}

fn main() {
    if let Err(err) = run() {
        println!("xato: {err}");
        match err.downcast_ref::<LimitError>() {
            Some(e) => println!("chegara: {}", e.limit),
            None => println!("boshqa xato"),
        }
    }
}
```

```text
xato: tezlik 130 km/soat chegarasidan oshdi
chegara: 130
```

`check_speed(150)?` ichida `LimitError` qutiga solinadi (heap'da yangi ajratish, `Box`, 45-dars) va tur yo'qoladi: `run`ning chaqiruvchisi faqat `dyn Error`ni ko'radi. `downcast_ref::<LimitError>()` run vaqtida tipni solishtiradi va mos kelsa `Some(&LimitError)` qaytaradi. Shuning uchun kutubxona API'sida aniq tip afzal: u `downcast_ref` talab qilmaydi va kompilyator qaysi variantlar mumkinligini bilib turadi. `Box<dyn Error>` tur yo'qotishi evaziga qulaylik beradi.

Yana bir nozik joy: `source()` qaytaradigan tip `&(dyn Error + 'static)`. `dyn Error` chunki zanjirdagi har bir bo'g'in turli tipda bo'lishi mumkin va ularni bir xil ko'rinishda saqlash kerak. `'static` esa tipning o'zida qisqa umrli reference'lar bo'lmasligini bildiradi (18-dars), shu tufayli `downcast_ref` ishlaydi va xato qiymatini thread yoki queue orqali uzatish mumkin. Shuning uchun xato tipi ichida `&'a str` kabi reference saqlash noqulay: tipga lifetime parametr qo'shiladi va `'static` bo'lmay qoladi. Xato ichiga egalik qiluvchi `String` solish oddiyroq yo'l.

## Misol: to'lov xatolari uchun tip

Bu ikkala bo'limdagi fikrlar bitta tipda: to'lov xatosi. Chaqiruvchi tur bo'yicha qaror qilishi kerak (qayta urinish yoki rad etish), shuning uchun enum.

```rust run
use std::error::Error;
use std::fmt;

#[derive(Debug)]
enum PaymentError {
    Declined { code: u16 },
    Network(NetworkError),
}

#[derive(Debug)]
struct NetworkError {
    host: String,
}

impl fmt::Display for NetworkError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "{} bilan aloqa uzildi", self.host)
    }
}

impl Error for NetworkError {}

impl fmt::Display for PaymentError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            PaymentError::Declined { code } => write!(f, "to'lov rad etildi (kod {code})"),
            PaymentError::Network(_) => write!(f, "to'lov shlyuziga ulanib bo'lmadi"),
        }
    }
}

impl Error for PaymentError {
    fn source(&self) -> Option<&(dyn Error + 'static)> {
        match self {
            PaymentError::Declined { .. } => None,
            PaymentError::Network(inner) => Some(inner),
        }
    }
}

impl PaymentError {
    fn is_retryable(&self) -> bool {
        matches!(self, PaymentError::Network(_))
    }
}

fn pay(order: u32) -> Result<(), PaymentError> {
    match order {
        1 => Ok(()),
        2 => Err(PaymentError::Declined { code: 51 }),
        _ => Err(PaymentError::Network(NetworkError {
            host: "pay.example.test".to_string(),
        })),
    }
}

fn main() {
    for order in 1..=3 {
        match pay(order) {
            Ok(()) => println!("buyurtma {order}: to'landi"),
            Err(err) => {
                println!("buyurtma {order}: {err}");
                if let Some(cause) = err.source() {
                    println!("  sababi: {cause}");
                }
                println!("  qayta urinish: {}", err.is_retryable());
            }
        }
    }
}
```

```text
buyurtma 1: to'landi
buyurtma 2: to'lov rad etildi (kod 51)
  qayta urinish: false
buyurtma 3: to'lov shlyuziga ulanib bo'lmadi
  sababi: pay.example.test bilan aloqa uzildi
  qayta urinish: true
```

`is_retryable` metodi tur haqidagi bilimni xato tipining o'zida saqlaydi. Chaqiruvchi matn qidirmaydi va yangi variant qo'shilganda `matches!` ni bitta joyda yangilaysiz. Bu "xato tuzilmasi" ning amaliy foydasi: qaror qabul qilish mantig'i tipda, xabar matnida emas.

## Qachon qo'llamaslik kerak

- **Kichik ilova yoki skript.** Har xato uchun enum, Display, Error va From yozish ko'p qo'lda kod. Agar chaqiruvchi xatoni faqat bosib chiqarsa, `Box<dyn Error>` yoki 34-darsdagi `anyhow` yetarli.
- **Hamma xato bitta tipga tiqilgan.** Bitta katta `AppError` enum'i barcha modul xatolarini yig'sa, har bir funksiya uni qaytaradi, lekin aksariyat variantlar o'sha funksiya uchun mumkin emas. Chaqiruvchi `match`da keraksiz variantlarni ushlashga majbur. Yaxshiroq: modul uchun o'z xato tipi, yuqori sathda ularni `From` bilan birlashtirish.
- **`Display`da sababni qo'shish.** "`o'qilmadi: fayl topilmadi`" ko'rinishi qulay tuyuladi, lekin zanjir chiqaruvchi bilan birga ishlatilsa matn takrorlanadi. Yuqoridagi std qoidasiga amal qiling.
- **Ortiqcha tafsilot.** Xatoga parol, token yoki to'liq so'rov tanasini solmang: `Debug` log'ga tushadi. Faqat qaror va tashxis uchun kerak narsani saqlang.
- **Kutubxonada ochiq enum.** Public enum'ga variant qo'shish breaking change (37-dars). Barqaror API uchun `#[non_exhaustive]` yoki yopiq struct.

## Boshqa tillar bilan: Go va TypeScript

Go'da `error` interface'ida bitta metod bor (`Error() string`), sabab zanjiri esa `Unwrap()` va `%w` bilan quriladi. Rust'da bu ikkiga bo'lingan: `Display` (Go'ning `Error()`i) va `source()` (Go'ning `Unwrap()`i). Farq: Rust'da zanjir tip tizimi darajasida kafolatlangan (`&dyn Error`), Go'da `errors.As` bilan run vaqtida qidiriladi. Rust'da shunga o'xshash vosita `downcast_ref`.

TypeScript'da `class AppError extends Error` va `new Error(msg, { cause })` bor, lekin `catch (e)` da `e` har qanday qiymat bo'lishi mumkin va tur tekshiruvi `instanceof` bilan qo'lda. Rust'da `Result<T, ConfigError>` imzosi o'zi qaysi xato turini kutishni aytadi va `match` barcha variantlarni qamrashi shart.

## Xulosa

- `std::error::Error` `Debug + Display` talab qiladi; metodlari default'ga ega, shuning uchun eng sodda implementatsiya bo'sh `impl Error for T {}`.
- Xato xabari qisqa, kichik harfli va oxirida tinish belgisiz bo'ladi, chunki u boshqa xabarlarga ulanadi.
- `source()` sabab zanjirini beradi. O'ralgan xato yo `source()`da, yo `Display`da bo'lsin, ikkalasida emas, aks holda zanjir chiqishida matn takrorlanadi.
- Ko'p manbali funksiya uchun enum qulay. Kontekstsiz o'tish uchun `From` va `?`, qo'shimcha ma'lumot (qator, yo'l) kerak bo'lsa `map_err`.
- Xato tipi `Error + Send + Sync + 'static` bo'lsin (C-GOOD-ERR) va `()` xato tipi bo'lmasin.
- Aniq tur kerak bo'lsa, `match` yoki `downcast_ref` ishlating, xabar matnini tekshirmang.
