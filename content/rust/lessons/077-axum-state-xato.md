---
n: 77
slug: axum-state-xato
title: "axum: state, IntoResponse va xatolarni javobga aylantirish"
summary: "axum'da umumiy holat (State, Arc, FromRef) qanday uzatiladi, IntoResponse nima qiladi, handler xatolarini AppError enum'i orqali to'g'ri HTTP javobiga aylantirish, ichki xatolarni mijozdan yashirish va o'z extractor'ingiz bilan rejection'larni bir xil shaklga keltirish."
duration: 50
sources:
  - id: axum
    note: "State va FromRef (extract moduli), IntoResponse trait'i va uning implementatsiyalari, error handling bo'limi; repozitoriydagi error-handling va customize-extractor-error misollari"
  - id: thiserror
    note: "#[derive(Error)], #[error(...)], #[from] va #[error(transparent)] atributlari"
  - id: rust-std
    note: "std::error::Error::source (xato zanjiri), Arc, RwLock va atomic tiplar"
quiz:
  - q: "Handler `async fn get_plate(...) -> Result<String, String>` va `Err(\"qurilma topilmadi\".to_string())` qaytaradi. Mijoz qanday status oladi?"
    options:
      - "404 Not Found: axum `Err` variantini resurs topilmadi holati deb talqin qiladi"
      - "200 OK: `Err` ichidagi `String` ham statusni o'zgartirmaydigan oddiy javobga aylanadi"
      - "500 Internal Server Error: har qanday `Err` kutilmagan server xatosi hisoblanadi"
      - "Javob yo'q: `E` `std::error::Error` bo'lmagani uchun kompilyatsiya xatosi chiqadi"
    answer: 1
    explain: "`Result<T, E>` `IntoResponse` ni `T: IntoResponse, E: IntoResponse` bo'lganda amalga oshiradi va ichidagi qiymatning o'z `into_response`ini chaqiradi. `String` uchun status 200. Xato matni 200 bilan qaytadi: mijoz uni muvaffaqiyat deb o'qiydi. Shu sababli handler xatosi uchun status aniq belgilovchi tip (`AppError`) kerak."
  - q: "`Router::new().route(\"/hits\", get(hits))` dagi `hits` `State<AppState>` oladi, lekin `.with_state(...)` yozilmagan. Nima bo'ladi?"
    options:
      - "Kompilyatsiya xatosi: `Router<AppState>` `serve` uchun `Service` emas"
      - "Runtime'da birinchi `/hits` so'rovida state topilmay, mijozga 500 qaytadi"
      - "Handler `AppState::default()` bo'sh state bilan ishlaydi"
      - "Server ishga tushadi, lekin `/hits` marshruti o'chiriladi va 404 qaytaradi"
    answer: 0
    explain: "`Router<S>` dagi `S` hali berilmagan state tipini bildiradi. `with_state` uni `Router<()>`ga aylantiradi, faqat shunisi `axum::serve` bilan ishlatiladi. Shu sababli state yo'qligi kompilyatsiya bosqichida ushlanadi (xato matni `Router<AppState>: Service<...> is not satisfied`)."
  - q: "Handler ichida `let mut hits = state.hits.lock().unwrap(); *hits += 1; tokio::time::sleep(...).await;` yozildi (`std::sync::Mutex`). Natija?"
    options:
      - "Kompilyatsiya bo'ladi va ishlaydi, faqat so'rovlar lock navbatida biroz sekinlashadi"
      - "Kompilyatsiya bo'ladi, lekin runtime'da albatta deadlock: kompilyator buni sezmaydi"
      - "Kompilyatsiya xatosi: `MutexGuard` `.await` dan o'tadi, future `Send` bo'lmaydi"
      - "Kompilyatsiya xatosi: `std` `Mutex::lock()` ni `async fn` ichida chaqirish taqiqlangan"
    answer: 2
    explain: "axum handler future'i `Send` bo'lishi kerak, chunki tokio task'ni boshqa thread'ga ko'chirishi mumkin. `std::sync::MutexGuard` `Send` emas va `.await` oralig'ida tirik. Yechim: guard'ni `.await` dan oldin tugatish (alohida blok) yoki guard await orqali o'tishi kerak bo'lsa `tokio::sync::Mutex`."
  - q: "`AppState` ichida `Arc<Metrics>` bor. Handler `State<Arc<Metrics>>` olishi uchun nima qilish kerak?"
    options:
      - "`impl FromRef<AppState> for Arc<Metrics>` yozish kerak"
      - "Router tipini `Router<Arc<Metrics>>` qilib qayta e'lon qilish"
      - "`Extension<Arc<Metrics>>` ga o'tish: `State` bitta tip beradi"
      - "Hech narsa: `State<T>` mos tipli maydonni struct'dan o'zi topadi"
    answer: 0
    explain: "`State<T>` extractor'i `T: FromRef<S>` bo'lganda ishlaydi (S - router state'i). O'z tipi uchun `FromRef` implementatsiyasi (yoki `macros` feature bilan derive) handler argumentiga state'dan faqat kerakli qismni beradi. Qo'shimcha foyda: handler butun `AppState`ga bog'lanib qolmaydi."
  - q: "`AppError::Internal(anyhow::Error)` uchun `into_response` ichida nima qilish to'g'ri?"
    options:
      - "Xato matnini zanjiri bilan JSON'da mijozga qaytarish, shunda muammoni debug qilish oson bo'ladi"
      - "Tafsilotni log'ga yozib, mijozga esa faqat 500 status va umumiy xabarni qaytarish"
      - "`panic!` qilib tokio task'ni to'xtatish, shunda buzilgan holatdagi so'rov davom etmay qoladi"
      - "400 Bad Request qaytarish, chunki ichki xatoning sababi odatda mijoz yuborgan so'rovda bo'ladi"
    answer: 1
    explain: "Ichki xato matnlari fayl yo'llari, SQL parchalari, ichki tip nomlarini ochib qo'yishi mumkin (xavfsizlik) va mijoz ularni baribir tuzata olmaydi. Log'da tafsilot, javobda umumiy kod va xabar. Status esa xato kimning aybi ekanini aytadi: ichki muammo 5xx, so'rov muammosi 4xx."
  - q: "`#[error(\"ichki xato\")] Internal(#[from] std::io::Error)` bor. Handler `Result<String, AppError>` qaytaradi va ichida `std::fs::read_to_string(path)?` bor. `?` nima qiladi?"
    options:
      - "`io::Error` ni o'zicha `IntoResponse` qilib, mijozga xato matni bilan qaytaradi"
      - "`?` xato bo'lsa `unwrap` kabi panic qiladi va axum so'rovni javobsiz uzib qo'yadi"
      - "Xatoni jimgina yutib, o'qilmagan fayl o'rniga bo'sh `String` beradi"
      - "`From` orqali `AppError::Internal` ga o'girib qaytaradi, mijoz esa 500 oladi"
    answer: 3
    explain: "`?` xatoni `From::from` bilan handler'ning xato tipiga aylantiradi (32-dars). `#[from]` shu `From` implementatsiyasini hosil qiladi. Handler `Err(AppError)` qaytaradi, `Result<T, E>: IntoResponse` esa uni javobga o'giradi."
task:
  title: "Xatolarni to'g'ri HTTP javobiga aylantiring"
  prompt: |
    Starter kodidagi uchta handler xatoni `Result<String, String>` ko'rinishida qaytaradi. Natijada barcha xatolar `200 OK` bilan ketadi, `/report` esa mijozga ichki fayl yo'lini (`os error 2`) ham ochib beradi.

    `AppError` enum'ini `thiserror` bilan yozing (`NotFound(u32)`, `BadSpeed` va `Internal`), unga `IntoResponse` amalga oshiring va handler'larni `Result<String, AppError>` ga o'tkazing. Talablar: topilmagan qurilma uchun 404, tezlikni parse qilib bo'lmasa 400, `/report` dagi fayl xatosi uchun 500. Xato javoblari JSON bo'lsin: `{"error":{"code":"...","message":"..."}}`. 500 javobida ichki sabab bo'lmasin (faqat `ichki xato`), tafsilot esa stderr'ga yozilsin. Handler ichida `?` operatori ishlasin (`#[from]` bilan).

    Cargo.toml: `axum = "0.8.9"`, `tokio = { version = "1", features = ["full"] }`, `thiserror = "2"`, `serde_json = "1"`.
  lang: rust
  starter: |
    use axum::{
        Router,
        extract::{Path, State},
        routing::get,
    };
    use std::{collections::HashMap, sync::Arc};

    type Plates = Arc<HashMap<u32, String>>;

    async fn get_plate(State(plates): State<Plates>, Path(id): Path<u32>) -> Result<String, String> {
        plates
            .get(&id)
            .cloned()
            .ok_or_else(|| format!("qurilma #{id} topilmadi"))
    }

    async fn check_speed(Path(raw): Path<String>) -> Result<String, String> {
        let kmh: f32 = raw.parse().map_err(|e| format!("tezlik noto'g'ri: {e}"))?;
        Ok(format!("{kmh} km/h"))
    }

    async fn report() -> Result<String, String> {
        std::fs::read_to_string("/var/fleet/report.csv").map_err(|e| e.to_string())
    }

    #[tokio::main]
    async fn main() {
        let plates: Plates = Arc::new(HashMap::from([(7, "01A007AA".to_string())]));
        let app = Router::new()
            .route("/plates/{id}", get(get_plate))
            .route("/speed/{raw}", get(check_speed))
            .route("/report", get(report))
            .with_state(plates);

        let listener = tokio::net::TcpListener::bind("127.0.0.1:3080")
            .await
            .unwrap();
        axum::serve(listener, app).await.unwrap();
    }
  solution: |
    use axum::{
        Json, Router,
        extract::{Path, State},
        http::StatusCode,
        response::{IntoResponse, Response},
        routing::get,
    };
    use serde_json::json;
    use std::{collections::HashMap, sync::Arc};

    type Plates = Arc<HashMap<u32, String>>;

    #[derive(Debug, thiserror::Error)]
    enum AppError {
        #[error("qurilma #{0} topilmadi")]
        NotFound(u32),
        #[error("tezlik noto'g'ri: {0}")]
        BadSpeed(#[from] std::num::ParseFloatError),
        #[error("ichki xato")]
        Internal(#[from] std::io::Error),
    }

    impl IntoResponse for AppError {
        fn into_response(self) -> Response {
            let (status, code) = match &self {
                AppError::NotFound(_) => (StatusCode::NOT_FOUND, "not_found"),
                AppError::BadSpeed(_) => (StatusCode::BAD_REQUEST, "bad_speed"),
                AppError::Internal(e) => {
                    eprintln!("ichki xato: {e}");
                    (StatusCode::INTERNAL_SERVER_ERROR, "internal")
                }
            };
            let body = json!({ "error": { "code": code, "message": self.to_string() } });
            (status, Json(body)).into_response()
        }
    }

    async fn get_plate(State(plates): State<Plates>, Path(id): Path<u32>) -> Result<String, AppError> {
        plates.get(&id).cloned().ok_or(AppError::NotFound(id))
    }

    async fn check_speed(Path(raw): Path<String>) -> Result<String, AppError> {
        let kmh: f32 = raw.parse()?;
        Ok(format!("{kmh} km/h"))
    }

    async fn report() -> Result<String, AppError> {
        Ok(std::fs::read_to_string("/var/fleet/report.csv")?)
    }

    #[tokio::main]
    async fn main() {
        let plates: Plates = Arc::new(HashMap::from([(7, "01A007AA".to_string())]));
        let app = Router::new()
            .route("/plates/{id}", get(get_plate))
            .route("/speed/{raw}", get(check_speed))
            .route("/report", get(report))
            .with_state(plates);

        let listener = tokio::net::TcpListener::bind("127.0.0.1:3080")
            .await
            .unwrap();
        axum::serve(listener, app).await.unwrap();
    }
  solutionNotes: |
    - `#[from]` `ParseFloatError` va `io::Error` uchun `From` hosil qiladi, shuning uchun handler ichida `raw.parse()?` va `read_to_string(...)?` yetarli.
    - `into_response` ichida `&self` ustida `match` qilinadi: status va kod aniqlanadi, xabar `self.to_string()` dan olinadi (`#[error]` matni). `Internal` varianti uchun xabar `ichki xato` o'zgarmas, `io::Error` esa faqat `eprintln!` ga ketadi.
    - `Result<String, AppError>` handler qaytaradigan tip bo'lib qoladi: `String: IntoResponse` va `AppError: IntoResponse`, demak butun `Result` ham.
    - `BadSpeed` xabarida `ParseFloatError` matni mijozga chiqadi: bu mijoz yuborgan qiymat haqidagi xato, uni ochish xavfsiz. `io::Error` esa server tomoni va yashiriladi. Qaysi xato matni mijozga ketishi har bir variant uchun alohida qaror.
    - Yo'l parametri `Path<u32>` bilan o'qilganda noto'g'ri qiymat uchun axum rejection'i hali oddiy matn qaytaradi: uni ham JSON qilish uchun o'z extractor'ingiz kerak (darsning chuqurroq qismida).
  checklist:
    - "`/plates/99` -> 404 va JSON `not_found`"
    - "`/speed/tez` -> 400 va JSON `bad_speed`"
    - "`/report` -> 500, javobda fayl yo'li yo'q, stderr'da tafsilot bor"
    - "Muvaffaqiyatli so'rovlar (`/plates/7`, `/speed/55.5`) 200 qaytaradi"
    - "Handler'larda `?` ishlatilgan, qo'lda `map_err(|e| e.to_string())` yo'q"
---

## Muammo

Haqiqiy servis ikki narsaga tayanadi: handler'lar orasida bo'lishiladigan resurslar (ma'lumotlar bazasi pool'i, konfiguratsiya, kesh, hisoblagichlar) va xatolarni mijozga tushunarli javob sifatida qaytarish. Express'da birinchisi odatda modul darajasidagi global o'zgaruvchi yoki `app.locals` orqali hal bo'ladi: kim xohlasa o'qiydi, kim xohlasa o'zgartiradi, testda almashtirish qiyin. NestJS dependency injection konteyneri ishlatadi, u ham reflection va decorator metadata'sida ishlaydi. Xatolar uchun Express'da `next(err)` va maxsus middleware, NestJS'da exception filter bor; unutib qo'yilgan `try/catch` esa ushlanmagan `Promise` rejection'ga aylanishi mumkin.

Rust'da ikkala muammo ham tip darajasida hal qilinadi. Umumiy holat Router'ga bir marta beriladi va handler uni `State<T>` argumenti orqali **aniq** so'raydi; boshqa handler'ga hech narsa o'zi o'tmaydi. Xato esa oddiy qiymat: handler `Result<T, E>` qaytaradi va `E` o'zini HTTP javobiga aylantirishni biladi. Bu yondashuvning eng ko'p uchraydigan tuzog'i: `Result<String, String>` handler'i xato matnini ham `200 OK` bilan qaytaradi (quyida ko'ramiz). Bu dars shu tuzoqdan qutulish va servisni to'g'ri qurish yo'lini beradi. Kod axum 0.8.9 bilan haqiqiy serverda curl orqali tekshirilgan.

## Asosiy g'oya

### State, Arc va with_state

`State<S>` extractor'i Router'ga `with_state(value)` bilan berilgan qiymatning nusxasini handler'ga uzatadi. Shartlar: tip `Clone + Send + Sync + 'static`. Har so'rovda nusxa olinadi, shuning uchun nusxa arzon bo'lishi kerak: `Arc<T>` (atomik hisoblagichni oshiradi, ma'lumotni ko'chirmaydi, 51-dars). Odatda state'ni `#[derive(Clone)]` bilan struct qilib, ichidagi har bir resursni `Arc` ga o'raydilar:

```rust
#[derive(Clone, Default)]
struct AppState {
    registry: Arc<RwLock<Registry>>,
    metrics: Arc<Metrics>,
}
```

Router tipi `Router<S>`: `S` - **hali berilmagan** state tipi. `Router::new()` `Router<()>`, ya'ni state kerak emas. `State<AppState>` so'raydigan handler qo'shsangiz, tip `Router<AppState>` ga aylanadi va u hali ishga tushirishga tayyor emas: `with_state(state)` uni yana `Router<()>` qiladi. Agar `with_state`ni unutsangiz, xato kompilyatsiya vaqtida chiqadi. Bu kod kompilyatsiya bo'lmaydi:

```rust
use axum::{Router, extract::State, routing::get};
use std::sync::{Arc, Mutex};

#[derive(Clone, Default)]
struct AppState {
    hits: Arc<Mutex<u64>>,
}

async fn hits(State(state): State<AppState>) -> String {
    format!("{}", state.hits.lock().unwrap())
}

#[tokio::main]
async fn main() {
    let app = Router::new().route("/hits", get(hits));
    let listener = tokio::net::TcpListener::bind("127.0.0.1:0").await.unwrap();
    axum::serve(listener, app).await.unwrap();
}
```

```text
error[E0277]: the trait bound `for<'a> Router<AppState>: tower_service::Service<IncomingStream<'a, tokio::net::TcpListener>>` is not satisfied
   --> src/bin/e77a.rs:17:27
    |
 17 |     axum::serve(listener, app).await.unwrap();
    |     -----------           ^^^ the trait `for<'a> tower_service::Service<IncomingStream<'a, tokio::net::TcpListener>>` is not implemented for `Router<AppState>`
    |     |
    |     required by a bound introduced by this call
```

Xato `serve` qatorida turibdi, lekin sabab `with_state` yo'qligida. Bu darsda tez-tez uchraydigan o'rgatuvchi o'rin: "`Router<AppState>` `Service` emas" degan xabarni ko'rsangiz, state berilmagan. Express'da bunday xato faqat runtime'da, birinchi so'rovda `undefined` bilan chiqardi.

### O'zgaruvchan holat: Mutex va RwLock

State ichida o'zgaradigan ma'lumot bo'lsa, `Arc<RwLock<T>>` yoki `Arc<Mutex<T>>` ishlatiladi (51-dars), sodda hisoblagich uchun esa `AtomicU64` yetadi. Asosiy qoida: handler async, ya'ni uning future'i tokio task'ida turli thread'larga ko'chishi mumkin, shuning uchun u `Send` bo'lishi shart (50, 66-darslar). `std::sync::MutexGuard` `Send` emas, va u `.await` oralig'ida tirik tursa, handler kompilyatsiya bo'lmaydi. `#[axum::debug_handler]` (76-darsdagi `macros` feature) bilan xabar aniq chiqadi:

```rust
async fn record(State(state): State<AppState>) -> String {
    let mut hits = state.hits.lock().unwrap();
    *hits += 1;
    tokio::time::sleep(Duration::from_millis(10)).await;
    format!("{}", *hits)
}
```

```text
error: future cannot be sent between threads safely
  --> src/bin/e77c.rs:10:1
   |
10 | #[axum::debug_handler]
   | ^^^^^^^^^^^^^^^^^^^^^^ future returned by `record` is not `Send`
   |
   = help: within `impl Future<Output = String>`, the trait `Send` is not implemented for `std::sync::MutexGuard<'_, u64>`
note: future is not `Send` as this value is used across an await
  --> src/bin/e77c.rs:14:51
   |
12 |     let mut hits = state.hits.lock().unwrap();
   |         -------- has type `std::sync::MutexGuard<'_, u64>` which is not `Send`
13 |     *hits += 1;
14 |     tokio::time::sleep(Duration::from_millis(10)).await;
   |                                                   ^^^^^ await occurs here, with `mut hits` maybe used later
```

Xato to'g'ri: guard'ni ushlab turib `await` qilish boshqa task'larni shu lock'da bloklab, deadlock xavfini tug'diradi. Ikki yechim bor. Birinchisi (ko'pincha eng yaxshisi): lock'ni qisqa blokda olib, qiymatni nusxalab, guard'ni `await`dan oldin tugatish. Ikkinchisi: lock gap orqali `await` qilish kerak bo'lsa, `tokio::sync::Mutex` (63-dars). Quyidagi serverda handler'lar ichida `.await` yo'q, shuning uchun `std::sync::RwLock` mos va tezroq.

### FromRef: state'ning bir qismini so'rash

Handler butun `AppState`ni emas, faqat kerakli resursni so'rashi mumkin. `State<T>` `T: FromRef<S>` bo'lganda ishlaydi. Misolda `State<Arc<Metrics>>` uchun qo'lda amalga oshirdik:

```rust
impl FromRef<AppState> for Arc<Metrics> {
    fn from_ref(state: &AppState) -> Self {
        state.metrics.clone()
    }
}
```

Shunda `stats(State(metrics): State<Arc<Metrics>>)` handler'i `AppState`ni bilmaydi: uni alohida testlash oson va bog'lanish kamayadi (NestJS'da konstruktorga faqat kerakli provider'ni olishga o'xshaydi). axum'ning `macros` feature'i bilan `#[derive(FromRef)]` ham bor. `Extension<T>` esa shunga o'xshash, lekin tip runtime'da qidiriladi va u yo'q bo'lsa so'rov 500 bilan tugaydi; `State` bu xatoni kompilyatsiyaga ko'chiradi, shuning uchun u ma'qulroq.

## Chuqurroq: IntoResponse va xato dizayni

### IntoResponse nima

Handler istalgan `IntoResponse` tipini qaytarishi mumkin. Bu trait qiymatni `Response` ga aylantiradi. axum quyidagilar uchun tayyor implementatsiyalar beradi: `&'static str`, `String` (200, `text/plain`), `StatusCode` (bo'sh body), `Json<T>` (200, `application/json`), `Html<T>`, `()` va kortejlar: `(StatusCode, T)`, `(StatusCode, [(HeaderName, HeaderValue); N], T)` va hokazo, ularda birinchi element status, o'rtadagisi header'lar, oxirgisi body. `Result<T, E>` ham: ikkala tomon `IntoResponse` bo'lsa, `Ok`ning va `Err`ning o'z `into_response`i chaqiriladi. Aynan shu sabab `Result<String, String>` tuzoq bo'ladi: `Err(String)` ham oddiy `String` sifatida 200 bilan ketadi. Xato bo'lishi uchun xato tipi status belgilashi kerak.

Mexanizmni Playground'da ishlaydigan modelda ko'ramiz (axum yo'q, `thiserror` bor). Model uch narsani ko'rsatadi: `Result<T, E>` uchun blanket `IntoResponse`, enum'dan status va kod ajratish va `Error::source` zanjirini faqat log'ga yozish:

```rust run
use std::error::Error as _;
use std::num::ParseIntError;
use thiserror::Error;

struct Response {
    status: u16,
    body: String,
}

trait IntoResponse {
    fn into_response(self) -> Response;
}

impl IntoResponse for String {
    fn into_response(self) -> Response {
        Response {
            status: 200,
            body: self,
        }
    }
}

impl IntoResponse for (u16, String) {
    fn into_response(self) -> Response {
        Response {
            status: self.0,
            body: self.1,
        }
    }
}

// axum'dagi kabi: Result ikkala tomoni IntoResponse bo'lsa, o'zi ham IntoResponse.
impl<T: IntoResponse, E: IntoResponse> IntoResponse for Result<T, E> {
    fn into_response(self) -> Response {
        match self {
            Ok(v) => v.into_response(),
            Err(e) => e.into_response(),
        }
    }
}

#[derive(Debug, Error)]
enum AppError {
    #[error("qurilma #{0} topilmadi")]
    NotFound(u32),
    #[error("tezlik noto'g'ri: {0}")]
    BadSpeed(String),
    #[error("ichki xato")]
    Internal(#[from] ParseIntError),
}

impl IntoResponse for AppError {
    fn into_response(self) -> Response {
        let (status, code) = match &self {
            AppError::NotFound(_) => (404, "not_found"),
            AppError::BadSpeed(_) => (400, "bad_speed"),
            AppError::Internal(_) => {
                // Zanjirni log'ga yozamiz, mijozga esa faqat umumiy xabar boradi.
                let mut chain = vec![self.to_string()];
                let mut cur = self.source();
                while let Some(e) = cur {
                    chain.push(e.to_string());
                    cur = e.source();
                }
                println!("  [log] {}", chain.join(" <- "));
                (500, "internal")
            }
        };
        let body = format!(r#"{{"code":"{code}","message":"{self}"}}"#);
        (status, body).into_response()
    }
}

fn get_device(id: u32) -> Result<String, AppError> {
    match id {
        7 => Ok(format!("qurilma #{id}: 01A007AA")),
        _ => Err(AppError::NotFound(id)),
    }
}

// `limit_cfg` serverning o'z sozlamasi: uni parse qilib bo'lmasa, bu mijoz aybi emas.
fn check_speed(raw: &str, limit_cfg: &str) -> Result<String, AppError> {
    let limit: u32 = limit_cfg.parse()?; // ParseIntError -> AppError::Internal (From orqali)
    let kmh: u32 = raw
        .parse()
        .map_err(|_| AppError::BadSpeed(format!("`{raw}` son emas")))?;
    if kmh > limit {
        return Err(AppError::BadSpeed(format!("{kmh} > {limit}")));
    }
    Ok(format!("{kmh} km/h"))
}

fn serve(label: &str, handler_result: impl IntoResponse) {
    let res = handler_result.into_response();
    println!("{label} -> {} {}", res.status, res.body);
}

fn main() {
    serve("GET /devices/7", get_device(7));
    serve("GET /devices/99", get_device(99));
    serve("GET /speed/80", check_speed("80", "90"));
    serve("GET /speed/120", check_speed("120", "90"));
    serve("GET /speed/abc", check_speed("abc", "90"));
    serve("GET /speed/80 (sozlama buzuq)", check_speed("80", "9o"));
}
```

```text
GET /devices/7 -> 200 qurilma #7: 01A007AA
GET /devices/99 -> 404 {"code":"not_found","message":"qurilma #99 topilmadi"}
GET /speed/80 -> 200 80 km/h
GET /speed/120 -> 400 {"code":"bad_speed","message":"tezlik noto'g'ri: 120 > 90"}
GET /speed/abc -> 400 {"code":"bad_speed","message":"tezlik noto'g'ri: `abc` son emas"}
  [log] ichki xato <- invalid digit found in string
GET /speed/80 (sozlama buzuq) -> 500 {"code":"internal","message":"ichki xato"}
```

`[log]` qatori mijozga ketmaydi: mijoz faqat `{"code":"internal","message":"ichki xato"}` ni oladi. `check_speed` ichida `limit_cfg.parse()?` (server sozlamasi) `ParseIntError`ni `AppError::Internal`ga o'giradi: `#[from]` atributi `From<ParseIntError> for AppError` hosil qiladi, `?` esa shu konversiyani chaqiradi. Foydalanuvchi qiymatining xatosi (`raw.parse()`) esa `map_err` bilan `BadSpeed` ga o'tkaziladi: xato kimning aybi ekani status kodini aniqlaydi.

### AppError dizayni

Yaxshi `AppError` uchta narsani ajratadi:

1. **Status** (mijozga nima bo'lgani): 404, 409, 422, 500.
2. **Mashina o'qiydigan kod** (`not_found`, `plate_taken`): mijoz dasturi shu kod bo'yicha qaror qiladi, matn o'zgarsa sinmaydi.
3. **Odam o'qiydigan xabar**: faqat mijozga ko'rsatish xavfsiz bo'lganda.

Ichki xatolar (ma'lumotlar bazasi uzilishi, fayl xatosi, tashqi servis) uchun `Internal(#[from] anyhow::Error)` varianti qulay: `?` har qanday xatoni qabul qiladi (34-dars). Lekin shu yerda anyhow'ning chegarasi ko'rinadi: u status bermaydi, shuning uchun `anyhow` faqat "baribir 500" xatolari uchun ishlatiladi, boshqa holatlar esa alohida variant bo'ladi.

## Misol: qurilmalar servisi

Haqiqiy server shu dizaynda yozilgan. U ro'yxatga olingan qurilmalarni `Arc<RwLock<..>>` da saqlaydi, `FromRef` bilan hisoblagichni ajratadi va xatolarni JSON shaklida qaytaradi. Kod axum 0.8.9 bilan kompilyatsiya qilingan va ishga tushirilgan:

```rust
use axum::{
    Json, Router,
    extract::{FromRef, FromRequest, Path, Request, State, rejection::JsonRejection},
    http::{HeaderValue, StatusCode, header},
    response::{IntoResponse, Response},
    routing::get,
};
use serde::{Deserialize, Serialize};
use serde_json::json;
use std::{
    collections::BTreeMap,
    sync::{
        Arc, RwLock,
        atomic::{AtomicU64, Ordering},
    },
};

#[derive(Clone, Serialize)]
struct Device {
    id: u32,
    plate: String,
}

#[derive(Default)]
struct Registry {
    next_id: u32,
    devices: BTreeMap<u32, Device>,
}

#[derive(Default)]
struct Metrics {
    created: AtomicU64,
}

#[derive(Clone, Default)]
struct AppState {
    registry: Arc<RwLock<Registry>>,
    metrics: Arc<Metrics>,
}

// State<Arc<Metrics>> ham ishlashi uchun: AppState'dan qism olish yo'li.
impl FromRef<AppState> for Arc<Metrics> {
    fn from_ref(state: &AppState) -> Self {
        state.metrics.clone()
    }
}

#[derive(Debug, thiserror::Error)]
enum AppError {
    #[error("qurilma #{0} topilmadi")]
    NotFound(u32),
    #[error("{0}")]
    Validation(String),
    #[error("davlat raqami band: {0}")]
    PlateTaken(String),
    #[error("JSON noto'g'ri: {0}")]
    BadJson(String),
    #[error(transparent)]
    Internal(#[from] anyhow::Error),
}

impl IntoResponse for AppError {
    fn into_response(self) -> Response {
        let (status, code) = match &self {
            AppError::NotFound(_) => (StatusCode::NOT_FOUND, "not_found"),
            AppError::Validation(_) => (StatusCode::UNPROCESSABLE_ENTITY, "validation"),
            AppError::PlateTaken(_) => (StatusCode::CONFLICT, "plate_taken"),
            AppError::BadJson(_) => (StatusCode::BAD_REQUEST, "bad_json"),
            AppError::Internal(e) => {
                // Tafsilot faqat log'ga, mijozga umumiy xabar.
                eprintln!("ichki xato: {e:#}");
                let body = json!({ "error": { "code": "internal", "message": "ichki xato" } });
                return (StatusCode::INTERNAL_SERVER_ERROR, Json(body)).into_response();
            }
        };
        let body = json!({ "error": { "code": code, "message": self.to_string() } });
        (status, Json(body)).into_response()
    }
}

// Json'ning rejection'ini AppError'ga aylantiruvchi extractor.
struct AppJson<T>(T);

impl<S, T> FromRequest<S> for AppJson<T>
where
    Json<T>: FromRequest<S, Rejection = JsonRejection>,
    S: Send + Sync,
{
    type Rejection = AppError;

    async fn from_request(req: Request, state: &S) -> Result<Self, Self::Rejection> {
        match Json::<T>::from_request(req, state).await {
            Ok(Json(v)) => Ok(AppJson(v)),
            Err(rej) => Err(AppError::BadJson(rej.body_text())),
        }
    }
}

#[derive(Deserialize)]
struct NewDevice {
    plate: String,
}

async fn list_devices(State(state): State<AppState>) -> Json<Vec<Device>> {
    let reg = state.registry.read().unwrap();
    Json(reg.devices.values().cloned().collect())
}

async fn get_device(
    State(state): State<AppState>,
    Path(id): Path<u32>,
) -> Result<Json<Device>, AppError> {
    let reg = state.registry.read().unwrap();
    reg.devices
        .get(&id)
        .cloned()
        .map(Json)
        .ok_or(AppError::NotFound(id))
}

async fn create_device(
    State(state): State<AppState>,
    AppJson(new): AppJson<NewDevice>,
) -> Result<Response, AppError> {
    let plate = new.plate.trim().to_uppercase();
    if plate.is_empty() || plate.len() > 10 {
        return Err(AppError::Validation(
            "plate 1..=10 belgidan iborat bo'lsin".into(),
        ));
    }
    let mut reg = state.registry.write().unwrap();
    if reg.devices.values().any(|d| d.plate == plate) {
        return Err(AppError::PlateTaken(plate));
    }
    reg.next_id += 1;
    let device = Device {
        id: reg.next_id,
        plate,
    };
    reg.devices.insert(device.id, device.clone());
    state.metrics.created.fetch_add(1, Ordering::Relaxed);

    let location = HeaderValue::from_str(&format!("/devices/{}", device.id)).unwrap();
    Ok((
        StatusCode::CREATED,
        [(header::LOCATION, location)],
        Json(device),
    )
        .into_response())
}

async fn delete_device(
    State(state): State<AppState>,
    Path(id): Path<u32>,
) -> Result<StatusCode, AppError> {
    let mut reg = state.registry.write().unwrap();
    reg.devices
        .remove(&id)
        .map(|_| StatusCode::NO_CONTENT)
        .ok_or(AppError::NotFound(id))
}

async fn stats(State(metrics): State<Arc<Metrics>>) -> String {
    format!(
        "yaratilgan qurilmalar: {}",
        metrics.created.load(Ordering::Relaxed)
    )
}

async fn boom() -> Result<&'static str, AppError> {
    let n: u32 = "12x".parse().map_err(anyhow::Error::from)?;
    let _ = n;
    Ok("bu yerga yetmaydi")
}

fn app(state: AppState) -> Router {
    Router::new()
        .route("/devices", get(list_devices).post(create_device))
        .route("/devices/{id}", get(get_device).delete(delete_device))
        .route("/stats", get(stats))
        .route("/boom", get(boom))
        .with_state(state)
}

#[tokio::main]
async fn main() {
    let listener = tokio::net::TcpListener::bind("127.0.0.1:3078")
        .await
        .unwrap();
    axum::serve(listener, app(AppState::default()))
        .await
        .unwrap();
}
```

Kodda ikki joy alohida e'tiborga loyiq. Birinchisi, `create_device` ichida `write()` guard'i bor, lekin handler ichida `.await` yo'q: shuning uchun future `Send` bo'lib qoladi. Ikkinchisi, `AppJson<T>` o'z extractor'i: u `Json<T>` ni o'rab, `JsonRejection`ni `AppError::BadJson` ga o'giradi. axum 0.8 da `FromRequest` oddiy `async fn` bilan yoziladi (`async_trait` kerak emas, Rust 1.75 dan trait'larda `async fn`, 65-dars). Bound `Json<T>: FromRequest<S, Rejection = JsonRejection>` ichki `Json` ning rejection tipi `JsonRejection` ekanini talab qiladi.

Server ishga tushirilib, quyidagi so'rovlar yuborildi:

```text
$ curl -X POST localhost:3078/devices -H 'content-type: application/json' -d '{"plate":"01a123bc"}'
HTTP/1.1 201 Created
content-type: application/json
location: /devices/1
content-length: 27

{"id":1,"plate":"01A123BC"}

$ curl -X POST localhost:3078/devices -H 'content-type: application/json' -d '{"plate":"01A123BC"}'
HTTP/1.1 409 Conflict
content-type: application/json
content-length: 73

{"error":{"code":"plate_taken","message":"davlat raqami band: 01A123BC"}}

$ curl -X POST localhost:3078/devices -H 'content-type: application/json' -d '{"plate":"   "}'
HTTP/1.1 422 Unprocessable Entity
content-type: application/json
content-length: 80

{"error":{"code":"validation","message":"plate 1..=10 belgidan iborat bo'lsin"}}

$ curl -X POST localhost:3078/devices -H 'content-type: application/json' -d '{"plate":'
HTTP/1.1 400 Bad Request
content-type: application/json
content-length: 151

{"error":{"code":"bad_json","message":"JSON noto'g'ri: Failed to parse the request body as JSON: plate: EOF while parsing a value at line 1 column 9"}}

$ curl localhost:3078/devices/99
HTTP/1.1 404 Not Found
content-type: application/json
content-length: 64

{"error":{"code":"not_found","message":"qurilma #99 topilmadi"}}

$ curl localhost:3078/devices/abc
HTTP/1.1 400 Bad Request
content-type: text/plain; charset=utf-8
content-length: 42

Invalid URL: Cannot parse `abc` to a `u32`

$ curl localhost:3078/stats
HTTP/1.1 200 OK
content-type: text/plain; charset=utf-8
content-length: 24

yaratilgan qurilmalar: 1

$ curl localhost:3078/boom
HTTP/1.1 500 Internal Server Error
content-type: application/json
content-length: 52

{"error":{"code":"internal","message":"ichki xato"}}

$ curl -X DELETE localhost:3078/devices/1
HTTP/1.1 204 No Content
```

Natijalarni o'qing: ikkinchi `POST` bir xil davlat raqami uchun `409 Conflict` va kod `plate_taken` oldi (raqam katta harfga keltirilgani uchun `01a123bc` va `01A123BC` bir xil). `{"plate":"   "}` handler'ning validatsiyasidan o'tmadi (422), tugallanmagan JSON esa `AppJson` orqali bir xil JSON shaklidagi 400 oldi. `/boom` ichida `"12x".parse()` xatosi `anyhow::Error` ga o'ralib, `?` orqali `AppError::Internal` ga tushdi; mijozga faqat `ichki xato` bordi, serverning stderr'ida esa `ichki xato: invalid digit found in string` qatori chiqdi. `/devices/abc` esa hali `text/plain` bilan qaytdi: `Path<u32>` rejection'i `AppError`dan o'tmaydi. To'liq bir xil format uchun `Path` va `Query` ni ham xuddi `AppJson` kabi o'rash kerak (yoki `#[derive(FromRequestParts)]` bilan, `macros` feature talab qiladi). Ommaviy API'da shu qadam kerak: mijoz kutgan format hamma xato uchun bir xil bo'lishi lozim.

`DELETE` javobi `204 No Content` va bo'sh body: `StatusCode` o'zi `IntoResponse`.

## Qachon qo'llamaslik kerak

- **Hamma narsani bitta `AppState`ga solish.** State'ning o'sib borishi "god object" ga olib keladi: har handler butun dunyoga bog'lanadi. Handler'lar `FromRef` bilan faqat kerakli resursni olsin va tayyor servis tiplarini (repository, 80-dars) state'ga qo'ying.
- **`Arc<Mutex<HashMap>>` ni ma'lumotlar bazasi o'rniga ishlatish.** Misoldagi `Registry` o'quv maqsadida; ko'p instansiyali servis, qayta ishga tushish va kuzatuv talablari uchun ma'lumotlar bazasi kerak (79-dars). Xotiradagi state keshlar va hisoblagichlar uchun yaxshi.
- **Qulflarni `.await` orqali ushlab turish.** `tokio::sync::Mutex` bunga yo'l beradi, lekin sekinroq va kutayotgan task'larni uzoq kutishga undaydi. Avval ishni shunday qayta yozing: ma'lumotni olib, lock'ni qo'yib yuborib, keyin await qiling.
- **`Box<dyn Error>` yoki `anyhow::Error` ni handler xatosi sifatida bevosita qaytarish.** Ikkalasi ham `IntoResponse` emas, va ularni qo'lda 500 ga o'tkazish xatolarni bir xil qiladi: 404 ham, 422 ham 500 bo'lib qoladi. Xato ro'yxati yopiq bo'lsa, enum yaxshiroq.
- **Ichki xato matnini mijozga berish.** Hatto "faqat dev muhitida" degan shartli yo'l ham ko'pincha production'ga o'tib qoladi. Konfiguratsiya bilan emas, kod bilan ajrating: tafsilot log'da.
- **Har bir handler uchun alohida xato tipi.** Bir nechta enum ko'paysa, `From` konversiyalari tarqab ketadi. Servis darajasida bitta `AppError`, qatlam (repository) darajasida o'z xatolari bo'lishi odatda yetarli.

## Boshqa tillar bilan: Express, NestJS va Go

Express'da markaziy xato middleware'i (`(err, req, res, next)`) bor; xatolar `next(err)` yoki sinxron `throw` bilan keladi, async handler'dagi `throw` Express 5 gacha ushlanmay qolardi. NestJS'da `ExceptionFilter` va `HttpException`. Bularning hammasi runtime mexanizm: xato turini `instanceof` bilan tekshirasiz va unutilgan holat 500 bo'lib ketadi. axum'da xato turlarini `match` bilan to'liq sanab chiqishga majbursiz: yangi variant qo'shsangiz, `into_response` ichidagi `match` kompilyatsiya bo'lmaydi, yangi status qaroriga majbur qiladi (22-dars). DI konteyneri o'rniga `State` va `FromRef`: ulanishlar yaratilganda ko'rinadi, reflection yo'q.

Go'da `http.Handler` odatda dependency'larni ushlab turgan struct'ning metodi bo'ladi (`func (s *Server) getDevice(w, r)`), xato esa `if err != nil { http.Error(w, ..., 500); return }` bilan qo'lda qayta ishlanadi. Bu bilan bog'liq xato: `return`ni unutish va javobni ikki marta yozish. Rust'da handler `Result` qaytaradi, `return` va `?` birgalikda xato yo'lini majburlaydi, javobni ikki marta yozib bo'lmaydi.

## Xulosa

- State `Router::with_state` bilan beriladi, handler uni `State<T>` bilan so'raydi; `S: Clone`, shuning uchun ichki resurslar `Arc` ga o'raladi. `with_state` unutilsa, `Router<AppState>: Service` xatosi kompilyatsiyada chiqadi.
- `std` lock'larining guard'i `.await` orqali o'tmasligi kerak (future `Send` bo'lishi shart); aks holda kompilyator rad etadi. Kerak bo'lsa `tokio::sync::Mutex`.
- `FromRef` handler'ga state'ning faqat kerakli qismini beradi va bog'lanishni kamaytiradi.
- `IntoResponse` qiymatni javobga aylantiradi: `String`, `StatusCode`, `Json`, kortejlar va `Result<T, E>` (ikki tomon ham `IntoResponse` bo'lganda). `Result<String, String>` xatoni ham 200 bilan qaytaradi: bu klassik tuzoq.
- `thiserror` bilan `AppError` enum'i status, mashina kodi va xabarni ajratadi; `#[from]` va `?` handler ichini sodda qiladi; ichki xatolar log'da qoladi, mijozga umumiy 500 boradi.
- `Json`, `Path`, `Query` rejection'lari standart holatda matn qaytaradi; bir xil xato formati uchun ularni `AppError` ga o'tkazadigan o'z extractor'i (`FromRequest`) yoziladi.
