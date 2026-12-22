---
n: 81
slug: tracing
title: "tracing: structured logging va span'lar"
summary: "tracing'da event va span farqi, #[instrument], EnvFilter bilan daraja boshqaruvi, async kodda span'ni to'g'ri biriktirish (enter va instrument), JSON log va axum'da TraceLayer; mexanizm std bilan qo'lda yozilgan modelda."
duration: 50
sources:
  - id: tracing
    note: "span moduli (Span::enter, Entered va EnteredSpan, in_scope), Instrument trait'i, #[instrument] atributi (skip, skip_all, fields, err), event va span makrolari"
  - id: tracing-subscriber
    note: "fmt::Subscriber builder'i (json, without_time, with_writer) va EnvFilter direktivalari (target=daraja, RUST_LOG)"
  - id: tokio-docs
    note: "tokio::spawn'ning Send talabi va tracing bilan tokio'ni ishlatish bo'limi"
quiz:
  - q: "`tracing`da event va span farqi nima?"
    options:
      - "Event xato va ogohlantirishlar uchun, span esa oddiy `info` xabarlari uchun"
      - "Event `println!` ning tuzilgan shakli, span esa har bir so'rov uchun alohida ochiladigan thread"
      - "Event bir lahzalik voqea, span esa ichidagi event'larga kontekst beruvchi vaqt oralig'i"
      - "Event async kodda ishlatiladi, span esa faqat sinxron kodda, chunki u `.await` ga chidamaydi"
    answer: 2
    explain: "Event nuqtaviy: `info!(...)` bir qator beradi. Span esa vaqt davomiyligi va kontekst: `assign{order_id=7}` ichida chiqqan har event o'sha maydonlar bilan chop etiladi. Shu tufayli bir vaqtda ishlayotgan ko'p so'rov loglarini request_id bo'yicha ajratib olish mumkin."
  - q: "Server `RUST_LOG=warn` bilan ishga tushirildi. `get_order{id=999}` ichidagi `warn!` qatorida `request{...}` va `get_order{...}` maydonlari chiqmadi, `info`da chiqardi. Sabab nima?"
    options:
      - "INFO darajali span'lar `warn` filtrida o'chadi, maydonlari ham kontekstga kirmaydi"
      - "`warn!` makrosi event'ni joriy span'dan tashqarida, ya'ni ota-kontekstsiz yozadi"
      - "`RUST_LOG=warn` ixcham formatni yoqadi, u span maydonlarini qatorga chiqarmaydi"
      - "Span maydonlari faqat `info!` event'lariga biriktiriladi, `warn!` va `error!` ga emas"
    answer: 0
    explain: "Filtr span'larga ham qo'llanadi: `#[instrument]` va `info_span!` standart `INFO` darajada. O'chirilgan span yaratilmaydi, uning maydonlari qatorda ko'rinmaydi. Kontekst kerak bo'lsa, span darajasini ham filtr o'tkazadigan qiling (masalan, `info` va `tower_http=debug`) yoki muhim span'ni yuqoriroq daraja bilan oching."
  - q: "`async fn` ichida `let _g = span.enter();` yozildi va keyin `.await` bor. `tokio::join!` bilan ikkita shunday future bir thread'da navbatma-navbat ishladi. Nima kuzatiladi?"
    options:
      - "Kompilyatsiya xatosi: `Entered` guard'ni `.await` orqali ushlab turib bo'lmaydi"
      - "Hammasi to'g'ri: executor har poll'da future'ning o'z span'ini o'zi tiklab beradi"
      - "Runtime panic: ikkinchi `enter()` birinchi guard hali drop bo'lmaganini aniqlaydi"
      - "Event'lar aralashadi: guard `.await` paytida ham span'ni thread'da joriy saqlaydi"
    answer: 3
    explain: "`enter()` span'ni thread'ning joriy span'i qiladi va guard drop bo'lguncha shunday qoladi, future to'xtab turganida ham, shuning uchun ikkinchi future uning ichida ochiladi (`task{a}:task{b}`). `Entered` `Send` ham bo'la oladi, shuning uchun kompilyator ham jim. Yechim: `.instrument(span)` yoki `in_scope`. `Instrument::instrument(span)` span'ni future'ga biriktiradi: u har `poll` da kiriladi va chiqiladi."
  - q: "`#[instrument]` bilan belgilangan funksiya `password: &str` oladi. Standart xatti-harakat va to'g'ri chora qaysi?"
    options:
      - "Argumentlar standart holatda yozilmaydi, ularni `fields(...)` bilan qo'shish kerak"
      - "Parol ham `Debug` bilan span maydoniga yoziladi; `skip(password)` yoki `skip_all` kerak"
      - "Faqat `Copy` tipli argumentlar yoziladi, `&str` parol esa logga tushmay qoladi"
      - "`password` nomli argument avtomatik `***` bilan yashiriladi, qo'shimcha chora shart emas"
    answer: 1
    explain: "Standart bo'yicha har argument Debug bilan maydon bo'ladi (demoda butun `Order` struct chiqdi), parol ham logga tushadi. Maxfiy yoki katta qiymatlarni `skip` qiling. `skip_all` va aniq `fields(order_id = order.id)` eng xavfsiz yo'l: yangi argument qo'shilsa logga o'zi tushmaydi."
  - q: "`tokio::spawn(async { info!(\"...\") })` so'rov span'i ichida chaqirildi, lekin span'dan chiqilgandan keyin task ishladi. Logda so'rov maydonlari yo'q. Qanday tuzatiladi?"
    options:
      - "`std::thread::spawn` ga o'tish: yangi thread joriy span'ni meros oladi"
      - "`RUST_LOG=trace` qilish: shunda span maydonlari ham qatorlarda chiqadi"
      - "Task future'iga span biriktirish: `fut.instrument(Span::current())`"
      - "`async` blok boshida `let _g = Span::current().enter();` deb joriy span'ga kirish"
    answer: 2
    explain: "Joriy span thread-local holat. Yangi task boshqa vaqtda yoki boshqa thread'da ishlaydi va uni avtomatik olmaydi: span'lar spawn'dan o'tmaydi. `Span` `Clone`, `Send` va arzon, shuning uchun `instrument(span.clone())` standart usul. `async` blok ichida olingan `Span::current()` kech bo'ladi. Demoda `kontekstsiz` qatorida `request{id=1}` yo'q, `kontekst bilan` qatorida bor."
  - q: "`EnvFilter::new(\"info,db=debug\")` nimani anglatadi?"
    options:
      - "Umumiy daraja `info`, `db` target'i uchun esa `debug` darajasi ham o'tadi"
      - "`db` target'i `info` darajada, qolgan barcha target'lar `debug` da"
      - "`info` darajasi konsolga, `debug` darajasi `db` nomli faylga yoziladi"
      - "`info` va `debug` o'tadi, lekin faqat `db` target'idan, boshqalari yo'q"
    answer: 0
    explain: "Direktivalar vergul bilan ajratiladi. `target=daraja` shakli shu target (va uning `::` bilan ichki modullari) uchun darajani o'zgartiradi, yolg'iz daraja esa qolganlari uchun standart. Ko'pincha `RUST_LOG` env o'zgaruvchisi shu sintaksisni oladi, kodni qayta kompilyatsiya qilmasdan."
task:
  title: "Kontekstli log: #[instrument] va EnvFilter"
  prompt: |
    Starter'dagi `reserve` funksiyasi qurilmani band qiladi va bir nechta log yozadi, lekin filtr `warn` darajasida va `warn!` qatorida qaysi buyurtma va qaysi qurilma ekani ko'rinmaydi.

    Funksiyani `#[instrument(err)]` bilan belgilang, shunda har event `reserve{order_id=.. device=..}` konteksti bilan chiqadi va `Err` qaytsa alohida `ERROR` qatori yoziladi. Filtrni `info,db=debug` qiling: target'i `db` bo'lgan `debug!` qatori ham ko'rinsin, boshqa qatorlar `info` dan yuqori. `main` ichidagi chaqiruvlarni va `reserve` tanasini o'zgartirmang.

    Cargo.toml: `tracing = "0.1"`, `tracing-subscriber = { version = "0.3", features = ["env-filter"] }`.
  lang: rust
  starter: |
    use tracing::{debug, info, warn};
    use tracing_subscriber::{EnvFilter, fmt};

    fn reserve(order_id: u64, device: &str) -> Result<(), String> {
        debug!(target: "db", "UPDATE devices SET status = 'busy'");
        info!(target: "db", rows = 1, "qurilma band qilindi");
        if device.is_empty() {
            warn!("qurilma nomi bo'sh");
            return Err(format!("buyurtma {order_id}: qurilma yo'q"));
        }
        Ok(())
    }

    fn main() {
        fmt()
            .with_env_filter(EnvFilter::new("warn"))
            .with_ansi(false)
            .without_time()
            .with_writer(std::io::stdout)
            .init();
        let _ = reserve(7, "01A123BC");
        let _ = reserve(8, "");
    }
  solution: |
    use tracing::{debug, info, instrument, warn};
    use tracing_subscriber::{EnvFilter, fmt};

    #[instrument(err)]
    fn reserve(order_id: u64, device: &str) -> Result<(), String> {
        debug!(target: "db", "UPDATE devices SET status = 'busy'");
        info!(target: "db", rows = 1, "qurilma band qilindi");
        if device.is_empty() {
            warn!("qurilma nomi bo'sh");
            return Err(format!("buyurtma {order_id}: qurilma yo'q"));
        }
        Ok(())
    }

    fn main() {
        fmt()
            .with_env_filter(EnvFilter::new("info,db=debug"))
            .with_ansi(false)
            .without_time()
            .with_writer(std::io::stdout)
            .init();
        let _ = reserve(7, "01A123BC");
        let _ = reserve(8, "");
    }
  solutionNotes: |
    - `#[instrument]` funksiya nomi bilan span ochadi va argumentlarni maydon qiladi. `order_id` raqam, `device` esa `Debug` bilan (qo'shtirnoqda) chiqadi.
    - `err` argumenti `Err` qaytganda `ERROR` darajasidagi event yozadi (`error=...`, `Display` bilan). Funksiya natijasi o'zgarmaydi.
    - `EnvFilter::new("info,db=debug")`: umumiy daraja `info`, `db` target'i uchun `debug`. Starter'dagi `warn` `info!` va `debug!` ni ham o'chirgan edi.
    - Haqiqiy loyihada filtrni qattiq yozmang: `EnvFilter::try_from_default_env()` bilan `RUST_LOG` dan oling va standart qiymatni zaxira qiling.
    - Argumentlardan biri maxfiy bo'lsa, `skip(nom)` yoki `skip_all` va `fields(...)` ishlating.
  checklist:
    - "`reserve` `#[instrument(err)]` bilan belgilangan"
    - "Har qatorda `reserve{order_id=.. device=..}` konteksti ko'rinadi"
    - "`debug!(target: \"db\", ...)` qatorlari chiqadi, filtr `info,db=debug`"
    - "`Err` qaytganda alohida `ERROR` qatori bor"
    - "`main` va `reserve` tanasi o'zgarmagan"
---

## Muammo

Dasturda xato chiqdi. Birinchi usul: `println!("buyurtma {id} band qilinmoqda")`. Bitta foydalanuvchi bilan ishlaydi. Server esa yuzlab so'rovni bir vaqtda bajaradi, loglar bir-biriga aralashadi: 3 ta buyurtma qatori, keyin 2 ta xato, keyin yana boshqa so'rovning qatori. Qaysi xato qaysi so'rovga tegishli, bilib bo'lmaydi. Ikkinchi muammo: `println!` qatori faqat matn. "Faqat `warn` dan yuqorisini ko'rsat", "faqat bazaga oid loglarni yoq", "hammasini JSON qilib monitoringga yubor" kabi talablar uchun matnni qayta parse qilishga to'g'ri keladi.

Node.js'da buni pino yoki winston hal qiladi: har log qatori obyekt, so'rov uchun "child logger" yaratiladi va `requestId` har qatorga qo'shiladi. Go'da `log/slog` va `slog.With(...)` shuni qiladi. Rust'da bu ishni `tracing` kutubxonasi bajaradi, ammo u oddiy logger emas, asinxron dasturlar uchun mo'ljallangan: u **vaqt oralig'i** (span) tushunchasini ham biladi. Span ichida chiqqan har log avtomatik shu oraliqning maydonlarini (masalan, `order_id=7`) oladi, qo'lda uzatish shart emas. Bu dars event va span farqini, `#[instrument]` atributini, filtrlashni, async kodda eng ko'p uchraydigan tuzoqni va axum bilan ulanishni ko'rsatadi.

## Asosiy g'oya

### Event, span, subscriber

`tracing`ning uch tushunchasi bor.

- **Event** - bir lahzadagi voqea: `info!(rows = 1, "qurilma band qilindi")`. Daraja (`TRACE`, `DEBUG`, `INFO`, `WARN`, `ERROR`), target (odatda modul yo'li, yoki `target: "db"` bilan qo'lda), xabar va ixtiyoriy maydonlar (`rows = 1`) bor.
- **Span** - vaqt oralig'i: `info_span!("assign", order_id = 7)`. Unga kirilganda (`enter`) u joriy span bo'ladi, chiqilganda (guard drop) oldingisiga qaytiladi. Span ichida chiqqan hamma event shu span'ning maydonlari bilan beriladi. Span'lar ichma-ich bo'ladi: `request{...}:get_order{id=7}`.
- **Subscriber** - event va span'larni qabul qilib, ular bilan nima qilishni hal qiladi: konsolga yozish, JSON qilish, filtrlash, OpenTelemetry'ga yuborish.

Muhim tuzilma: `tracing` kutubxonasi faqat makrolarni (`info!`, `info_span!`, `#[instrument]`) beradi. Ularni kutubxonalar ham (sqlx, tower-http, hyper) ishlatadi va ular qaysi subscriber borligini bilmaydi. Subscriber'ni faqat `main` tanlaydi, odatda `tracing-subscriber` kutubxonasidan. Subscriber o'rnatilmagan bo'lsa, hamma event jimgina tashlab yuboriladi. Shu sababli Rust ekotizimidagi kutubxona loglari bitta joydan boshqariladi.

```mermaid
flowchart LR
    A[info!, info_span!, instrument] --> B[Subscriber]
    S[sqlx, hyper, tower-http] --> B
    B --> F[EnvFilter: daraja va target]
    F --> O[fmt: matn yoki JSON]
```

### Mexanizm: span stack va filtr modeli

`tracing`ning ichki ishini Playground'da ko'rsatish uchun std bilan model yozamiz. Model uchta narsani qiladi: span'lar stack'i (`enter` guard'i `Drop`da chiqadi, 10-dars), `info,db=debug` kabi direktivalarni parse qiluvchi filtr (eng uzun mos target yutadi) va "span yo'li: target: xabar maydonlar" formatidagi chop etish. Haqiqiy kutubxonada span'lar thread-local'da saqlanadi va ko'p narsa murakkabroq, lekin qoidalar shu:

```rust run
use std::cell::RefCell;

#[derive(Clone, Copy, PartialEq, PartialOrd, Debug)]
enum Level {
    Debug,
    Info,
    Warn,
}

impl Level {
    fn name(self) -> &'static str {
        match self {
            Level::Debug => "DEBUG",
            Level::Info => " INFO",
            Level::Warn => " WARN",
        }
    }
}

// "info,db=debug" kabi direktivalar: umumiy daraja va target bo'yicha istisnolar.
struct Filter {
    default: Level,
    targets: Vec<(String, Level)>,
}

impl Filter {
    fn parse(spec: &str) -> Filter {
        let mut f = Filter {
            default: Level::Info,
            targets: Vec::new(),
        };
        for part in spec.split(',') {
            let level = |s: &str| match s {
                "debug" => Level::Debug,
                "warn" => Level::Warn,
                _ => Level::Info,
            };
            match part.split_once('=') {
                Some((target, lvl)) => f.targets.push((target.to_string(), level(lvl))),
                None => f.default = level(part),
            }
        }
        f
    }

    // Eng uzun mos target tanlanadi, topilmasa umumiy daraja.
    fn enabled(&self, target: &str, level: Level) -> bool {
        let min = self
            .targets
            .iter()
            .filter(|(t, _)| target == t || target.starts_with(&format!("{t}::")))
            .max_by_key(|(t, _)| t.len())
            .map(|(_, l)| *l)
            .unwrap_or(self.default);
        level >= min
    }
}

struct Subscriber {
    filter: Filter,
    spans: RefCell<Vec<String>>,
}

// Guard: yaratilganda span stack'ga tushadi, Drop'da chiqadi.
struct Entered<'a> {
    sub: &'a Subscriber,
}

impl Drop for Entered<'_> {
    fn drop(&mut self) {
        self.sub.spans.borrow_mut().pop();
    }
}

impl Subscriber {
    fn enter(&self, name: &str, fields: &[(&str, &str)]) -> Entered<'_> {
        let f: Vec<String> = fields.iter().map(|(k, v)| format!("{k}={v}")).collect();
        self.spans
            .borrow_mut()
            .push(format!("{name}{{{}}}", f.join(" ")));
        Entered { sub: self }
    }

    fn event(&self, level: Level, target: &str, msg: &str, fields: &[(&str, &str)]) {
        if !self.filter.enabled(target, level) {
            return;
        }
        let path = self.spans.borrow().join(":");
        let f: Vec<String> = fields.iter().map(|(k, v)| format!(" {k}={v}")).collect();
        let sep = if path.is_empty() {
            String::new()
        } else {
            format!("{path}: ")
        };
        println!("{} {sep}{target}: {msg}{}", level.name(), f.concat());
    }
}

fn assign(s: &Subscriber, order: u64, device: &str) {
    let _g = s.enter("assign", &[("order", &order.to_string())]);
    s.event(Level::Debug, "db", "SELECT qurilma", &[]);
    {
        let _g = s.enter("reserve", &[("device", device)]);
        s.event(Level::Info, "db", "band qilindi", &[("rows", "1")]);
        s.event(Level::Debug, "db", "UPDATE bajarildi", &[]);
    }
    s.event(Level::Warn, "api", "javob sekin", &[("ms", "480")]);
}

fn main() {
    for spec in ["info", "warn", "info,db=debug"] {
        println!("--- filter: {spec}");
        let s = Subscriber {
            filter: Filter::parse(spec),
            spans: RefCell::new(Vec::new()),
        };
        s.event(Level::Info, "api", "boshlandi", &[]);
        assign(&s, 7, "01A123BC");
        println!("stack bo'sh: {}", s.spans.borrow().is_empty());
    }
}
```

```text
--- filter: info
 INFO api: boshlandi
 INFO assign{order=7}:reserve{device=01A123BC}: db: band qilindi rows=1
 WARN assign{order=7}: api: javob sekin ms=480
stack bo'sh: true
--- filter: warn
 WARN assign{order=7}: api: javob sekin ms=480
stack bo'sh: true
--- filter: info,db=debug
 INFO api: boshlandi
DEBUG assign{order=7}: db: SELECT qurilma
 INFO assign{order=7}:reserve{device=01A123BC}: db: band qilindi rows=1
DEBUG assign{order=7}:reserve{device=01A123BC}: db: UPDATE bajarildi
 WARN assign{order=7}: api: javob sekin ms=480
stack bo'sh: true
```

`info` filtrida `db` target'idagi `debug` qatorlari yo'q, `info,db=debug` da esa ular paydo bo'ldi. `warn` filtrida faqat bitta qator qoldi. Span yo'li (`assign{order=7}:reserve{device=01A123BC}`) har qatorga stack'dan qo'shildi: `reserve` blokidan chiqilgach, keyingi `WARN` qatorida faqat `assign` qoldi. Oxirgi satr stack bo'shligini tasdiqlaydi: guard'lar Drop'da hammasini qaytardi. Aynan shu "guard yashagan paytgacha span faol" qoidasi keyingi bo'limdagi async tuzoqning ildizi.

## Chuqurroq: haqiqiy tracing

Quyidagi dastur haqiqiy `tracing` va `tracing-subscriber` bilan ishlaydi (Playground'da bu kutubxonalar yo'q, shuning uchun u `run` bloki emas; u lokal ishga tushirilgan, chiqish haqiqiy). Subscriber vaqt va rangsiz, stdout'ga yozadi, shunda chiqish barqaror:

```rust
use std::time::Duration;
use tracing::{Instrument, Level, debug, error, info, info_span, instrument, warn};
use tracing_subscriber::{EnvFilter, fmt};

struct Pool; // haqiqiy pool o'rniga: instrument'dan skip qilinadi

#[derive(Debug)]
struct Order {
    id: u64,
    plate: String,
}

#[instrument(skip_all, fields(order_id = order.id, plate = %order.plate, device), err)]
async fn assign(_pool: &Pool, order: Order) -> Result<u64, String> {
    debug!(target: "db", "SELECT bo'sh qurilma");
    let device = 42;
    tracing::Span::current().record("device", device);
    info!(target: "db", rows = 1, "qurilma band qilindi");
    if order.plate.is_empty() {
        return Err("davlat raqami yo'q".to_string());
    }
    Ok(device)
}

#[instrument(err)]
fn parse_port(s: &str) -> Result<u16, std::num::ParseIntError> {
    s.parse()
}

// Noto'g'ri: guard await orqali ushlab turilgan.
async fn bad(name: &'static str, ms: u64) {
    let span = info_span!("task", name);
    let _g = span.enter();
    tokio::time::sleep(Duration::from_millis(ms)).await;
    info!("tugadi");
}

// To'g'ri: span future'ga biriktirilgan.
async fn good(name: &'static str, ms: u64) {
    async {
        tokio::time::sleep(Duration::from_millis(ms)).await;
        info!("tugadi");
    }
    .instrument(info_span!("task", name))
    .await;
}

fn plain(filter: &str) -> impl tracing::Subscriber + Send + Sync + 'static {
    fmt()
        .with_env_filter(EnvFilter::new(filter))
        .with_ansi(false)
        .without_time()
        .with_writer(std::io::stdout)
        .finish()
}

#[tokio::main(flavor = "current_thread")]
async fn main() {
    println!("--- 1. filter: info");
    let sub = plain("info");
    tracing::subscriber::with_default(sub, || {
        info!("servis ishga tushdi");
        let _ = parse_port("808o");
    });

    println!("--- 2. filter: info,db=debug");
    let sub = plain("info,db=debug");
    let guard = tracing::subscriber::set_default(sub);
    let o = Order {
        id: 7,
        plate: "01A123BC".to_string(),
    };
    println!("{:?}", assign(&Pool, o).await);
    let o = Order {
        id: 8,
        plate: String::new(),
    };
    println!("{:?}", assign(&Pool, o).await);
    drop(guard);

    println!("--- 3. enter() await orqali");
    let guard = tracing::subscriber::set_default(plain("info"));
    tokio::join!(bad("a", 20), bad("b", 5));
    drop(guard);

    println!("--- 4. instrument()");
    let guard = tracing::subscriber::set_default(plain("info"));
    tokio::join!(good("a", 20), good("b", 5));
    drop(guard);

    println!("--- 5. spawn");
    let guard = tracing::subscriber::set_default(plain("info"));
    let (lost, kept) = {
        let outer = info_span!("request", id = 1);
        let _g = outer.enter();
        let lost = tokio::spawn(async { info!("spawn: kontekstsiz") });
        let kept = tokio::spawn(async { info!("spawn: kontekst bilan") }.instrument(outer.clone()));
        (lost, kept)
    };
    let _ = tokio::join!(lost, kept);
    drop(guard);

    println!("--- 6. json");
    let sub = fmt()
        .json()
        .with_max_level(Level::INFO)
        .without_time()
        .with_target(false)
        .with_writer(std::io::stdout)
        .finish();
    tracing::subscriber::with_default(sub, || {
        let span = info_span!("assign", order_id = 7);
        let _g = span.enter();
        warn!(retry = 2, "baza sekin");
        error!("uzildi");
    });
}
```

```text
--- 1. filter: info
 INFO r081_demo: servis ishga tushdi
ERROR parse_port{s="808o"}: r081_demo: error=invalid digit found in string
--- 2. filter: info,db=debug
DEBUG assign{order_id=7 plate=01A123BC}: db: SELECT bo'sh qurilma
 INFO assign{order_id=7 plate=01A123BC device=42}: db: qurilma band qilindi rows=1
Ok(42)
DEBUG assign{order_id=8 plate=}: db: SELECT bo'sh qurilma
 INFO assign{order_id=8 plate= device=42}: db: qurilma band qilindi rows=1
ERROR assign{order_id=8 plate= device=42}: r081_demo: error=davlat raqami yo'q
Err("davlat raqami yo'q")
--- 3. enter() await orqali
 INFO task{name="a"}:task{name="b"}: r081_demo: tugadi
 INFO task{name="a"}: r081_demo: tugadi
--- 4. instrument()
 INFO task{name="b"}: r081_demo: tugadi
 INFO task{name="a"}: r081_demo: tugadi
--- 5. spawn
 INFO r081_demo: spawn: kontekstsiz
 INFO request{id=1}: r081_demo: spawn: kontekst bilan
--- 6. json
{"level":"WARN","fields":{"message":"baza sekin","retry":2},"span":{"order_id":7,"name":"assign"},"spans":[{"order_id":7,"name":"assign"}]}
{"level":"ERROR","fields":{"message":"uzildi"},"span":{"order_id":7,"name":"assign"},"spans":[{"order_id":7,"name":"assign"}]}
```

### 1. #[instrument]

`#[instrument]` funksiya nomi bilan span ochadi va **har argumentni** `Debug` orqali maydon qiladi (`parse_port{s="808o"}`). Uch muhim sozlama:

- `skip(nom)` va `skip_all`: argumentni maydonga qo'shmaydi. Pool, parol, katta bufer kabi qiymatlar uchun. Demoda `skip_all` va aniq `fields(order_id = order.id, plate = %order.plate)` ishlatildi: `%` `Display` bilan yozishni bildiradi, aks holda `Debug` ishlatiladi. Bu eng xavfsiz yondashuv: funksiyaga keyinroq `password` argumenti qo'shilsa, u logga o'zi tushmaydi.
- `fields(device)`: qiymati hali noma'lum maydon e'lon qilinadi, keyin `Span::current().record("device", 42)` bilan to'ldiriladi. Demoda ikkinchi qatordan boshlab `device=42` paydo bo'ladi, birinchi `DEBUG` qatorida u hali yo'q.
- `err`: funksiya `Err` qaytarsa, `ERROR` darajasida event yoziladi (`error=davlat raqami yo'q`, `Display` bilan). Natijaning o'zi o'zgarmaydi, xato yuqoriga qaytadi. Bu xato qaytarilayotgan joyda, kontekst bilan birga qayd etiladi, 77-darsdagi `AppError` ga aylantirishdan oldin.

### 2. Daraja va target bo'yicha filtr

`EnvFilter::new("info,db=debug")` standart `info` va `db` target'i uchun `debug`. Dasturda `RUST_LOG` env o'zgaruvchisi shu sintaksisni oladi: `EnvFilter::try_from_default_env()` uni o'qiydi. Shunda bazaga oid muammoni qidirganda faqat `RUST_LOG=info,sqlx=debug` bilan qayta ishga tushirasiz, kod o'zgarmaydi. Kutubxonalar ham o'z target'lari bilan yozadi (`tower_http::trace::on_response`), shuning uchun ularni ham shunday boshqarasiz.

### 3. Async tuzoq: enter() va await

Demoning 3-bo'limi eng o'rgatuvchi. `bad` funksiyasida `let _g = span.enter();` guard'i `await` orqali ushlab turilgan. Ikkita shunday future bir thread'da `join!` bilan ishladi va natija:

```text
 INFO task{name="a"}:task{name="b"}: r081_demo: tugadi
 INFO task{name="a"}: r081_demo: tugadi
```

`b` ning event'i `a` span'i ichida chop etildi. Sabab: `enter()` span'ni **thread'ning** joriy span'i qiladi va guard drop bo'lguncha shunday qoladi. `a` kutib turganda (`await`), thread boshqa future'ni ishga tushirdi, u yana o'z span'ini shu ustiga ochdi. Kompilyator bu xatoni topmaydi: `Entered<'_>` `Send` ham bo'la oladi. 4-bo'limdagi to'g'ri variant `.instrument(span)`: span future'ga biriktiriladi va har `poll` da kirilib, chiqiladi, shuning uchun `task{name="b"}` va `task{name="a"}` alohida chiqdi.

`into_entered()` qaytaradigan `EnteredSpan` esa `!Send`. Uni `tokio::spawn` ichida await orqali ushlab turish kompilyatsiya xatosiga olib keladi (bu kod kompilyatsiya bo'lmaydi):

```rust
use std::time::Duration;
use tracing::{info, info_span};

#[tokio::main]
async fn main() {
    tokio::spawn(async {
        let _g = info_span!("task", name = "a").entered();
        tokio::time::sleep(Duration::from_millis(5)).await;
        info!("tugadi");
    })
    .await
    .unwrap();
}
```

```text
error: future cannot be sent between threads safely
   --> src/bin/r081_e.rs:6:5
    |
  6 | /     tokio::spawn(async {
  7 | |         let _g = info_span!("task", name = "a").entered();
  8 | |         tokio::time::sleep(Duration::from_millis(5)).await;
  9 | |         info!("tugadi");
 10 | |     })
    | |______^ future created by async block is not `Send`
    |
    = help: within `{async block@src/bin/r081_e.rs:6:18: 6:23}`, the trait `Send` is not implemented for `*mut ()`
note: future is not `Send` as this value is used across an await
   --> src/bin/r081_e.rs:8:54
    |
  7 |         let _g = info_span!("task", name = "a").entered();
    |             -- has type `EnteredSpan` which is not `Send`
  8 |         tokio::time::sleep(Duration::from_millis(5)).await;
    |                                                      ^^^^^ await occurs here, with `_g` maybe used later
note: required by a bound in `tokio::spawn`
   --> tokio-1.54.1/src/task/spawn.rs:176:21
    |
174 |     pub fn spawn<F>(future: F) -> JoinHandle<F::Output>
175 |     where
176 |         F: Future + Send + 'static,
    |                     ^^^^ required by this bound in `spawn`

error: could not compile `rustcheck` (bin "r081_e") due to 1 previous error
```

Xato matni muammoni aniq aytadi: `_g` `EnteredSpan` va u await orqali yashayapti. Qoida oddiy: async kodda `enter()` o'rniga `#[instrument]` (async fn'larda ham to'g'ri ishlaydi) yoki `.instrument(span)` ishlating; sinxron blok uchun `span.in_scope(|| ...)`.

### 4. spawn va kontekst

5-bo'lim: `request{id=1}` span'ida ikkita task ochildi, biri oddiy, biri `.instrument(outer.clone())` bilan. Task'lar span'dan chiqilgandan keyin ishladi: birinchisida `request{id=1}` yo'q, ikkinchisida bor. Span `Clone` va arzon, shuning uchun biriktirish odat bo'lishi kerak: `tokio::spawn(fut.instrument(Span::current()))`. Aks holda fon task'dagi xatoni qaysi so'rov keltirib chiqarganini topib bo'lmaydi.

### 5. JSON

6-bo'lim `fmt().json()`: har qator bitta JSON obyekt, `span` va `spans` maydonlarida kontekst. Bu log yig'uvchi tizimlar (Loki, Elasticsearch, Datadog) uchun qulay: maydonlar bo'yicha qidirish matnni regex bilan kesishdan ancha ishonchli. Ishlab chiqarishda JSON, lokal ishlab chiqishda oddiy matn: shu ikkisini sozlama bilan almashtiring.

## Misol: axum servisida TraceLayer

78-darsdagi `tower-http` `TraceLayer` har so'rov uchun span ochadi. Standart span minimal, shuning uchun `make_span_with` bilan o'zimizniki beriladi: usul, yo'l va `x-request-id`. Handler `#[instrument]` bilan belgilangan. Kod (axum 0.8, `tower-http` `trace` feature'i bilan) lokal ishga tushirilgan va `curl` bilan tekshirilgan:

```rust
use axum::{
    Router,
    extract::{Path, Request},
    http::StatusCode,
    routing::get,
};
use tower_http::trace::{DefaultOnResponse, TraceLayer};
use tracing::{Level, info, info_span, instrument, warn};
use tracing_subscriber::{EnvFilter, fmt};

#[instrument]
async fn get_order(Path(id): Path<u64>) -> Result<String, StatusCode> {
    info!("buyurtma o'qilmoqda");
    if id > 100 {
        warn!(id, "buyurtma topilmadi");
        return Err(StatusCode::NOT_FOUND);
    }
    Ok(format!("buyurtma {id}"))
}

async fn health() -> &'static str {
    "ok"
}

fn app() -> Router {
    let trace = TraceLayer::new_for_http()
        .make_span_with(|req: &Request| {
            let id = req
                .headers()
                .get("x-request-id")
                .and_then(|v| v.to_str().ok())
                .unwrap_or("yo'q");
            info_span!("request", method = %req.method(), path = req.uri().path(), request_id = id)
        })
        .on_response(DefaultOnResponse::new().level(Level::INFO));
    Router::new()
        .route("/health", get(health))
        .route("/orders/{id}", get(get_order))
        .layer(trace)
}

#[tokio::main]
async fn main() {
    let filter = EnvFilter::try_from_default_env().unwrap_or_else(|_| EnvFilter::new("info"));
    fmt()
        .with_env_filter(filter)
        .with_ansi(false)
        .without_time()
        .with_writer(std::io::stdout)
        .init();
    let listener = tokio::net::TcpListener::bind("127.0.0.1:3083")
        .await
        .unwrap();
    info!(addr = %listener.local_addr().unwrap(), "server tinglayapti");
    axum::serve(listener, app()).await.unwrap();
}
```

Uchta so'rov yuborildi (readiness tekshiruvi va `latency` o'lchovi uchun ishlatilgan `probe` so'rovi logdan olib tashlangan):

```text
$ curl -H 'x-request-id: abc-1' localhost:3083/orders/7
HTTP/1.1 200 OK
content-type: text/plain; charset=utf-8
content-length: 10

buyurtma 7

$ curl -H 'x-request-id: abc-2' localhost:3083/orders/999
HTTP/1.1 404 Not Found
content-length: 0


$ curl localhost:3083/health
HTTP/1.1 200 OK
content-type: text/plain; charset=utf-8
content-length: 2

ok
```

Server logi:

```text
 INFO r081_server: server tinglayapti addr=127.0.0.1:3083
 INFO request{method=GET path="/orders/7" request_id="abc-1"}:get_order{id=7}: r081_server: buyurtma o'qilmoqda
 INFO request{method=GET path="/orders/7" request_id="abc-1"}: tower_http::trace::on_response: finished processing request latency=0 ms status=200
 INFO request{method=GET path="/orders/999" request_id="abc-2"}:get_order{id=999}: r081_server: buyurtma o'qilmoqda
 WARN request{method=GET path="/orders/999" request_id="abc-2"}:get_order{id=999}: r081_server: buyurtma topilmadi id=999
 INFO request{method=GET path="/orders/999" request_id="abc-2"}: tower_http::trace::on_response: finished processing request latency=0 ms status=404
 INFO request{method=GET path="/health" request_id="yo'q"}: tower_http::trace::on_response: finished processing request latency=0 ms status=200
```

Har qatorda `request{method=GET path="/orders/999" request_id="abc-2"}` kontekstini ko'ring: `get_order{id=999}` uning ichida ochilgan, `warn!` esa ikkala span ichida chiqqan. Bitta `request_id` bo'yicha qidirib, shu so'rovning hamma qatorini (shu jumladan `on_response` va `status=404` ni) topasiz. `latency=0 ms` so'rov millisekunddan tez bajarilganini bildiradi.

Filtr bilan tajriba. `RUST_LOG=warn,tower_http=debug` bilan server ikkita so'rovga quyidagicha javob berdi:

```text
DEBUG tower_http::trace::on_request: started processing request
 INFO tower_http::trace::on_response: finished processing request latency=0 ms status=200
DEBUG tower_http::trace::on_eos: end of stream stream_duration=0 ms
DEBUG tower_http::trace::on_request: started processing request
 INFO tower_http::trace::on_response: finished processing request latency=0 ms status=200
DEBUG tower_http::trace::on_eos: end of stream stream_duration=0 ms
DEBUG tower_http::trace::on_request: started processing request
 WARN r081_server: buyurtma topilmadi id=999
 INFO tower_http::trace::on_response: finished processing request latency=0 ms status=404
```

Bu yerda ikkita muhim kuzatuv bor. Birinchi: `tower_http` qatorlarida `request{...}` kontekstining o'zi yo'q, chunki `request` span'i `INFO` va `warn` filtri uni o'chirdi (quiz'dagi savol). Ikkinchi: `tower_http=debug` yangi `DEBUG` qatorlarini (`on_request`, `on_eos`) ochdi. Faqat `RUST_LOG=warn` bilan esa log shunday bo'ldi:

```text
 WARN r081_server: buyurtma topilmadi id=999
```

`warn!` ning o'zi chiqdi, lekin qaysi so'rov ekani qatorda yo'q. Xulosa: loglarni kamaytirish uchun darajani ko'tarsangiz, kontekst ham yo'qoladi. Ko'pchilik servislarda standart `info` qoladi va shovqinli kutubxonalar alohida pasaytiriladi (`info,hyper=warn`).

## Qachon qo'llamaslik kerak

- **Oddiy skript yoki kichik CLI uchun `tracing`.** Bir martalik dastur uchun `println!` yoki `eprintln!` yetadi. `tracing` va `tracing-subscriber` bog'liqliklari, sozlash va tushunish narxi bor. Kutubxona yozayotgan bo'lsangiz esa `tracing` ni (subscriber siz) ishlatish ma'qul: foydalanuvchi o'zi tanlaydi.
- **Hamma funksiyaga `#[instrument]`.** Har chaqiruv span yaratadi. Qisqa va juda tez-tez chaqiriladigan funksiyada (ichki sikl, parsing) span narxi sezilishi mumkin; `level = "debug"` yoki `trace` ga tushiring. Natijani o'lchang, taxmin qilmang.
- **Maxfiy ma'lumotni logga yozish.** Parol, token, to'liq karta raqami, shaxsiy ma'lumot. `#[instrument]` standartda hamma argumentni yozadi: `skip_all` ni odat qiling. Ichma-ich struct'ning `Debug` chiqishi ham maxfiy maydonlarni oladi.
- **Metrikani log bilan almashtirish.** "Daqiqada nechta so'rov" kabi savol uchun log qatorlarini sanash qimmat va noaniq. Hisoblagich va gistogramma metrikalari (Prometheus) mos vosita; `tracing` ularni to'ldiradi, o'rnini bosmaydi.
- **Span'ni `enter()` bilan ushlab, await qilish.** Yuqorida ko'rsatildi: kontekst aralashadi. Async kodda `instrument` ishlating.
- **Kutilgan holatlar uchun `ERROR`.** "Foydalanuvchi topilmadi" (404) oddiy holat; `ERROR` deb yozsangiz, monitoring signallari shovqin bilan to'ladi. `WARN` yoki `INFO` mosroq, `ERROR` ni kutilmagan nosozliklar uchun saqlang.

## Boshqa tillar bilan: Node.js va Go

Node.js'da pino har qator uchun JSON obyekt beradi, `logger.child({ requestId })` bilan kontekst qo'shiladi. Express'da bu odatda middleware'da yaratiladi va `req.log` orqali uzatiladi: kontekstni qo'lda olib yurasiz va unutsangiz u yo'qoladi. Async kontekst uchun `AsyncLocalStorage` bor, ammo u ixtiyoriy va qo'lda ulanadi. `tracing`da span thread-local va future'ga biriktirilgan, shuning uchun funksiyaga logger uzatish shart emas; narxi: async kodda `instrument`ni to'g'ri ishlatish intizomi.

Go'da `log/slog` strukturali log beradi (`slog.Info("msg", "key", value)`) va `logger.With(...)` bilan kontekst yig'iladi, ko'pincha `context.Context` orqali uzatiladi. slog'da span tushunchasi yo'q: vaqt oralig'i va ichma-ich kontekst uchun OpenTelemetry alohida ulanadi. `tracing` bunday span'larni tilning o'zida beradi, va `tracing-opentelemetry` orqali ularni OTel span'lariga o'tkazish mumkin (bu darsda tekshirilmagan). Farq: Go'da kontekst odatda argument sifatida ochiq uzatiladi, Rust'da u yashirin (thread-local), shuning uchun async chegaralarda (spawn, thread pool) uni qo'lda biriktirish kerak.

## Xulosa

- `tracing` ikki narsani ajratadi: event (bir lahzali log) va span (vaqt oralig'i va kontekst). Span ichida chiqqan event span maydonlarini oladi.
- Kutubxona kodi makrolarni chaqiradi, dastur esa `main`da subscriber tanlaydi (`tracing-subscriber`: `fmt`, `EnvFilter`, JSON). Subscriber yo'q bo'lsa, hamma log tashlab yuboriladi.
- `#[instrument]` funksiyadan span yasaydi; argumentlarni `Debug` bilan yozadi, shuning uchun `skip_all` va aniq `fields(...)` ni odat qiling; `err` xatoni `ERROR` event sifatida yozadi.
- `EnvFilter` direktivalari `info,db=debug` va `RUST_LOG`: kodni o'zgartirmasdan daraja va target boshqariladi. Filtr span'larga ham qo'llanadi: o'chirilgan span konteksti qatorda yo'q.
- Async kodda span'ni `enter()` guard bilan await orqali ushlamang: kontekst aralashadi va kompilyator ogohlantirmaydi. `.instrument(span)`, `#[instrument]` yoki `in_scope` ishlating; `tokio::spawn` span'ni o'zi olmaydi, `instrument(span.clone())` bilan biriktiring.
- axum'da `TraceLayer` + `make_span_with` har so'rovga `request_id` bilan span beradi: bitta id bo'yicha so'rovning hamma loglarini topasiz.
