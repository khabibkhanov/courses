---
n: 76
slug: axum-asoslari
title: "axum: router, handler va extractor'lar"
summary: "axum 0.8 da Router, handler va extractor'lar qanday ishlaydi: Handler trait'i, FromRequestParts va FromRequest farqi, extractor tartibi, rejection'lar, nest va fallback; mexanizmni kichik modelda qurib ko'rish."
duration: 50
sources:
  - id: axum
    note: "Crate hujjatlari: Routing (Router::route, nest, fallback), Handlers, Extractors (tartib va body extractor'ning oxirgi bo'lishi qoidasi) va rejection tiplari"
  - id: tokio-docs
    note: "TcpListener (net moduli) va #[tokio::main]: axum::serve shu listener ustida ishlaydi"
  - id: tower
    note: "Service trait'i: Router va handler'lar tower Service sifatida ishlatiladi (batafsil 78-darsda)"
quiz:
  - q: "Express'dan ko'chirilgan kodda `.route(\"/devices/:id\", get(get_device))` yozilgan. axum 0.8 bilan nima bo'ladi?"
    options:
      - "`:id` capture bo'lib ishlayveradi: axum ikkala sintaksisni ham qo'llaydi"
      - "Kompilyatsiya xatosi: yo'l satri `route` makrosida compile-time'da tekshirib chiqiladi"
      - "`route` chaqirilganda panic bo'ladi: capture endi `{id}` shaklida yozilishi kerak"
      - "`:id` literal segment deb olinadi, shuning uchun `/devices/7` so'rovi 404 qaytaradi"
    answer: 2
    explain: "Yo'l satri runtime'da, `route` chaqirilganda tekshiriladi. axum 0.8 `:id` sintaksisini olib tashladi va noto'g'ri yozuvni panic bilan rad etadi (`Path segments must not start with ':'`): xato dastur ishga tushishdayoq, birinchi so'rovdan oldin chiqadi."
  - q: "`async fn create(Json(r): Json<NewReading>, headers: HeaderMap)` handler'i kompilyatsiya bo'lmaydi. Sabab nima?"
    options:
      - "`HeaderMap` extractor emas, sarlavhalarni handler'da `State` ichidan olish kerak bo'ladi"
      - "axum handler'ida body bilan birga faqat bitta argument bo'lishi mumkin, ikkinchisi ortiqcha"
      - "`Json` qatnashgan handler `Result` qaytarishi shart, chunki parse xatosi bo'lishi mumkin"
      - "`Json` body'ni iste'mol qiladi, shuning uchun faqat oxirgi argument bo'la oladi"
    answer: 3
    explain: "Body bir marta o'qiladi. axum bu qoidani tiplar bilan majburlaydi: oxirgidan oldingi argumentlar `FromRequestParts` bo'lishi kerak (`HeaderMap` shunday), oxirgisi `FromRequest` bo'lishi mumkin (`Json` shunday). Argumentlar tartibini almashtirish xatoni tuzatadi. 16 tagacha argument ruxsat etiladi."
  - q: "`async fn get_device(Path(id): Path<u32>)` va so'rov `GET /devices/abc`. Nima sodir bo'ladi?"
    options:
      - "Handler chaqirilmaydi: `Path` rejection'i `400 Bad Request` qaytaradi"
      - "Handler `id = 0` bilan chaqiriladi, chunki `u32` default qiymati olinadi"
      - "Handler ishga tushadi va `id` parse xatosi tufayli task panic qiladi"
      - "`404 Not Found` qaytadi, chunki `abc` uchun marshrut mos kelmaydi"
    answer: 0
    explain: "Marshrut mos keladi (`{id}` istalgan segmentni oladi), shuning uchun 404 emas. Extractor `u32` ga o'girishda muvaffaqiyatsiz bo'lsa, handler tanasi umuman ishga tushmaydi va extractor'ning rejection'i javobga aylanadi."
  - q: "Telemetriya `POST /readings` ga uchta turdagi noto'g'ri so'rov keldi: (1) Content-Type yo'q, (2) body `{\"deviceId\":7,` (to'liq emas), (3) body to'g'ri JSON, lekin `speedKmh` maydoni yo'q. `Json<NewReading>` qaysi statuslarni qaytaradi?"
    options:
      - "Hammasi `400`"
      - "(1) 415, (2) 400, (3) 422"
      - "(1) 400, (2) 422, (3) 422"
      - "(1) 415, (2) 422, (3) 400"
    answer: 1
    explain: "Content-Type yo'q: 415 Unsupported Media Type. Sintaksis xato (JSON tugamagan): 400. Sintaksis to'g'ri, lekin tipga mos emas (maydon yo'q, tur noto'g'ri): 422 Unprocessable Entity. Aynan shu uch holat curl bilan sinab ko'rildi."
  - q: "`Router::new().route(\"/a\", get(h1)).route(\"/a\", post(h2))` va `Router::new().route(\"/a\", get(h1)).route(\"/a\", get(h2))` haqida qaysi gap to'g'ri?"
    options:
      - "Ikkalasi ham panic qiladi: bitta yo'lga `route` faqat bir marta chaqiriladi"
      - "Birinchisi metodlarni birlashtiradi, ikkinchisi esa `Overlapping method route` panic beradi"
      - "Ikkalasi ham ishlaydi: keyingi `route` oldingi handler'ni jimgina almashtiradi"
      - "Birinchisi panic qiladi: `get` va `post` bitta `MethodRouter` da turolmaydi"
    answer: 1
    explain: "Bir xil yo'l uchun turli HTTP metodlar bitta `MethodRouter`ga birlashadi. Bir xil yo'l va bir xil metodni ikki marta ro'yxatdan o'tkazish xatosi startup'da panic bilan chiqadi (`Overlapping method route`), jimgina almashtirish yo'q."
  - q: "Nega model kodidagi `Handler<T>` trait'ida qo'shimcha `T` (va axum'da `M`) tip parametri bor?"
    options:
      - "`T` handler qaytaradigan javob tipini bildiradi va uni `IntoResponse` ga bog'laydi"
      - "Turli arity'dagi blanket impl'lar bir-biri bilan to'qnashmasligi (coherence) uchun"
      - "`T` runtime'da `TypeId` orqali qaysi handler chaqirilishini tanib olish uchun saqlanadi"
      - "`T` async va sinxron handler'larni ajratib, ularni turli thread pool'ga yo'naltirish uchun"
    answer: 1
    explain: "Kompilyator bitta tip bir nechta `Fn(A)`, `Fn(A, B)` trait'larini birga amalga oshirishi mumkinligini hisobga olib, `impl<F: Fn(A)> Handler for F` va `impl<F: Fn(A, B)> Handler for F` ni overlap deb hisoblaydi. Trait'ga `T` qo'shilsa, impl'lar turli `Handler<T1>`, `Handler<T2>` bo'ladi va to'qnashuv yo'qoladi. `M` esa `FromRequestParts` va `FromRequest` blanket impl'larini ajratadi."
task:
  title: "Handler'ni xavfsiz va tipli qiling"
  prompt: |
    Starter kodi kompilyatsiya bo'ladi va ishlaydi, lekin ikki joyda yomon: `id` `Path<String>` sifatida olinib, handler ichida `unwrap()` bilan parse qilinadi (`/devices/abc/readings` handler panic'iga va uzilgan ulanishga olib keladi), va `limit` query parametri butunlay e'tiborsiz qoldiriladi.

    Handler'ni quyidagicha o'zgartiring: `id` `Path<u32>` bo'lsin (noto'g'ri qiymatda axum o'zi 400 qaytarsin); `Query` extractor orqali `limit` o'qilsin, bo'lmasa default 10; `limit` 0 yoki 100 dan katta bo'lsa `400 Bad Request` va matnli izoh qaytarilsin; bilinmagan yo'llar uchun `404` va `{"error":"not_found"}` JSON javobi beradigan fallback qo'shilsin.

    Cargo.toml: `axum = "0.8.9"`, `tokio = { version = "1", features = ["full"] }`, `serde = { version = "1", features = ["derive"] }`, `serde_json = "1"`.
  lang: rust
  starter: |
    use axum::{Router, extract::Path, routing::get};

    async fn list_readings(Path(id): Path<String>) -> String {
        let id: u32 = id.parse().unwrap();
        format!("device={id} limit=10")
    }

    #[tokio::main]
    async fn main() {
        let app = Router::new().route("/devices/{id}/readings", get(list_readings));

        let listener = tokio::net::TcpListener::bind("127.0.0.1:3077")
            .await
            .unwrap();
        axum::serve(listener, app).await.unwrap();
    }
  solution: |
    use axum::{
        Json, Router,
        extract::{Path, Query},
        http::StatusCode,
        response::IntoResponse,
        routing::get,
    };
    use serde::Deserialize;
    use serde_json::json;

    #[derive(Deserialize)]
    struct Params {
        #[serde(default = "default_limit")]
        limit: u32,
    }

    fn default_limit() -> u32 {
        10
    }

    async fn list_readings(Path(id): Path<u32>, Query(p): Query<Params>) -> impl IntoResponse {
        if p.limit == 0 || p.limit > 100 {
            return (
                StatusCode::BAD_REQUEST,
                "limit 1..=100 oralig'ida bo'lsin".to_string(),
            );
        }
        (StatusCode::OK, format!("device={id} limit={}", p.limit))
    }

    async fn not_found() -> (StatusCode, Json<serde_json::Value>) {
        (StatusCode::NOT_FOUND, Json(json!({ "error": "not_found" })))
    }

    #[tokio::main]
    async fn main() {
        let app = Router::new()
            .route("/devices/{id}/readings", get(list_readings))
            .fallback(not_found);

        let listener = tokio::net::TcpListener::bind("127.0.0.1:3077")
            .await
            .unwrap();
        axum::serve(listener, app).await.unwrap();
    }
  solutionNotes: |
    - `Path<u32>` parse xatosini extractor'ga topshiradi: handler chaqirilmaydi, `400 Invalid URL: Cannot parse ...` javobi avtomatik. `unwrap()` esa handler task'ini panic qiladi va mijoz bo'sh javob oladi.
    - `Params` struct'idagi `#[serde(default = "default_limit")]` kalit yo'q bo'lganda 10 beradi, `limit=-1` yoki `limit=abc` esa `Query` rejection'i orqali 400 bo'ladi (u32 ga sig'maydi).
    - Chegara tekshiruvi (`0` va `100` dan katta) biznes qoida, serde buni bilmaydi. Uni handler ichida yoki `try_from` tipida (75-dars) ifodalash mumkin.
    - Handler `impl IntoResponse` qaytaradi: ikkala tarmoq ham `(StatusCode, String)`, shuning uchun tip bir xil. IntoResponse'ni 77-darsda chuqur ko'ramiz.
    - `fallback` faqat hech bir marshrut mos kelmagan holat uchun; mavjud yo'lda noto'g'ri metod esa 405 va `Allow` header'ini oladi.
  checklist:
    - "`GET /devices/7/readings` -> 200 va `device=7 limit=10`"
    - "`?limit=25` -> `limit=25`; `?limit=500` va `?limit=0` -> 400"
    - "`/devices/abc/readings` -> 400 (handler panic qilmaydi, ulanish uzilmaydi)"
    - "Noma'lum yo'l -> 404 va `{\"error\":\"not_found\"}`, `content-type: application/json`"
    - "Handler'da `unwrap()` yo'q"
---

## Muammo

Express'da marshrut yozish bir qatorli ish: `app.get('/devices/:id', (req, res) => ...)`. `req.params.id` esa hamisha matn, `req.query.limit` matn yoki massiv yoki `undefined`, `req.body` esa tekshirilmagan ob'ekt. Haqiqiy servisda har bir handler boshida bir xil kod takrorlanadi: id'ni songa aylantirish, tekshirish, noto'g'ri bo'lsa `res.status(400)`. Shuni unutgan bitta endpoint `NaN` bilan SQL so'rovigacha yetib boradi. NestJS bu muammoni dekoratorlar (`@Param`, `@Query`, `@Body`) va `ValidationPipe` bilan hal qiladi, lekin tip ma'lumoti reflection orqali, runtime'da ishlaydi va noto'g'ri sozlash jimgina o'tib ketishi mumkin.

axum bu muammoni boshqacha hal qiladi: handler oddiy `async fn`, uning **argumentlari** so'rovdan nimani olishini belgilaydi. `Path<u32>` argumenti "yo'ldan butun son ol, bo'lmasa so'rovni rad et" degani. Handler tanasi faqat hamma argument muvaffaqiyatli olingandan keyin ishga tushadi. Shu darsda biz Router va handler'lar qanday bog'langanini, extractor'larning ikki turini va nega tartib muhimligini ko'ramiz, so'ng mexanizmning o'zini ixcham modelda qurib chiqamiz. axum 0.8.9 (tokio jamoasi) ishlatiladi; kod haqiqiy serverga curl bilan yuborilgan so'rovlar bilan tekshirilgan.

## Asosiy g'oya

### Router, handler va serve

Eng kichik servis uchta narsadan iborat: `Router`, handler'lar va `axum::serve`. Quyidagi to'liq server qurilma, o'qishlar ro'yxati va yangi o'qishni qabul qiladigan marshrutlarni o'z ichiga oladi. Bu kod axum'ni talab qiladi, Playground'da ishlamaydi, shuning uchun u lokal tekshirilgan (axum 0.8.9, tokio 1.54):

```rust
use axum::{
    Json, Router,
    extract::{Path, Query, rejection::JsonRejection},
    http::{HeaderMap, StatusCode, header},
    routing::{get, post},
};
use serde::{Deserialize, Serialize};

#[derive(Serialize)]
struct Device {
    id: u32,
    plate: String,
    online: bool,
}

#[derive(Deserialize)]
struct ReadingsQuery {
    #[serde(default = "default_limit")]
    limit: u32,
    since: Option<u64>,
}

fn default_limit() -> u32 {
    10
}

#[derive(Deserialize, Serialize)]
#[serde(rename_all = "camelCase")]
struct NewReading {
    device_id: u32,
    lat: f64,
    lon: f64,
    speed_kmh: f32,
}

async fn health() -> &'static str {
    "ok"
}

async fn get_device(Path(id): Path<u32>) -> Json<Device> {
    Json(Device {
        id,
        plate: format!("01A{id:03}AA"),
        online: id % 2 == 1,
    })
}

async fn list_readings(Path(id): Path<u32>, Query(q): Query<ReadingsQuery>) -> String {
    format!("device={id} limit={} since={:?}", q.limit, q.since)
}

async fn create_reading(Json(r): Json<NewReading>) -> (StatusCode, Json<NewReading>) {
    (StatusCode::CREATED, Json(r))
}

async fn create_checked(payload: Result<Json<NewReading>, JsonRejection>) -> (StatusCode, String) {
    match payload {
        Ok(Json(r)) => (
            StatusCode::CREATED,
            format!("saqlandi: qurilma {}", r.device_id),
        ),
        Err(rej) => (rej.status(), format!("noto'g'ri JSON: {}", rej.body_text())),
    }
}

async fn fleet_device(Path((fleet, id)): Path<(u32, u32)>) -> String {
    format!("park {fleet}, qurilma {id}")
}

async fn who_am_i(headers: HeaderMap) -> String {
    headers
        .get(header::USER_AGENT)
        .and_then(|v| v.to_str().ok())
        .unwrap_or("noma'lum")
        .to_string()
}

async fn not_found() -> (StatusCode, &'static str) {
    (StatusCode::NOT_FOUND, "bunday yo'l yo'q")
}

fn api() -> Router {
    Router::new()
        .route("/devices/{id}", get(get_device))
        .route("/devices/{id}/readings", get(list_readings))
        .route("/readings", post(create_reading))
        .route("/readings/checked", post(create_checked))
        .route("/fleets/{fleet}/devices/{id}", get(fleet_device))
}

#[tokio::main]
async fn main() {
    let app = Router::new()
        .route("/health", get(health))
        .route("/whoami", get(who_am_i))
        .nest("/api/v1", api())
        .fallback(not_found);

    let listener = tokio::net::TcpListener::bind("127.0.0.1:3076")
        .await
        .unwrap();
    println!("tinglayapti: {}", listener.local_addr().unwrap());
    axum::serve(listener, app).await.unwrap();
}
```

Asosiy nuqtalar:

- `Router::new().route("/devices/{id}", get(get_device))` yo'l satrini va handler'ni bog'laydi. **axum 0.8 da capture `{id}` shaklida yoziladi**, Express/NestJS'dagi `:id` emas va `*rest` o'rniga `{*rest}`. Eski sintaksis `Router` yaratilayotganda panic beradi: `Path segments must not start with ':'. For capture groups, use {capture}`. Bu 0.7 dan o'tishda eng ko'p uchraydigan xato.
- `get(handler)`, `post(handler)` HTTP metodiga mos `MethodRouter` yaratadi. Bir yo'lga turli metodlar qo'shilsa ular birlashadi; bir xil yo'l va metodni ikki marta yozish startup'da `Overlapping method route. Handler for `GET /a` already exists` panic'ini beradi. Bu ham foydali: ziddiyat birinchi so'rovda emas, ishga tushishda ma'lum bo'ladi.
- `nest("/api/v1", api())` ichki Router'ni prefiks ostiga joylaydi (NestJS'dagi controller prefiksiga o'xshash). `merge` esa ikkita Router'ni prefikssiz birlashtiradi.
- `fallback` hech bir marshrut mos kelmaganda ishlaydi. Mavjud yo'lda noto'g'ri metod bo'lsa, axum o'zi `405 Method Not Allowed` va `Allow` header'ini qaytaradi.
- `axum::serve(listener, app)` tokio'ning `TcpListener` ustida ishlaydi (61-dars) va har ulanishni alohida task'da (60-dars) hal qiladi. Serverning o'zi qanday to'xtatilishini (graceful shutdown) 66-darsda ko'rgan edik.

Server ishga tushirilib, curl bilan quyidagi so'rovlar yuborildi (`date` header'i olib tashlangan):

```text
$ curl localhost:3076/api/v1/devices/7
HTTP/1.1 200 OK
content-type: application/json
content-length: 41

{"id":7,"plate":"01A007AA","online":true}

$ curl localhost:3076/api/v1/devices/7/readings
HTTP/1.1 200 OK
content-type: text/plain; charset=utf-8
content-length: 28

device=7 limit=10 since=None

$ curl 'localhost:3076/api/v1/devices/7/readings?limit=5&since=1700000000'
HTTP/1.1 200 OK
content-type: text/plain; charset=utf-8
content-length: 39

device=7 limit=5 since=Some(1700000000)

$ curl localhost:3076/api/v1/fleets/3/devices/12
HTTP/1.1 200 OK
content-type: text/plain; charset=utf-8
content-length: 18

park 3, qurilma 12

$ curl localhost:3076/api/v1/devices/abc
HTTP/1.1 400 Bad Request
content-type: text/plain; charset=utf-8
content-length: 42

Invalid URL: Cannot parse `abc` to a `u32`

$ curl 'localhost:3076/api/v1/devices/7/readings?limit=-1'
HTTP/1.1 400 Bad Request
content-type: text/plain; charset=utf-8
content-length: 72

Failed to deserialize query string: limit: invalid digit found in string

$ curl -X DELETE localhost:3076/api/v1/devices/7
HTTP/1.1 405 Method Not Allowed
allow: GET,HEAD
content-length: 0
```

Yo'lga e'tibor bering: `devices/abc` uchun javob `400` va matn `Invalid URL: Cannot parse `abc` to a `u32``. Bu matnni biz yozmadik, uni `Path` extractor'ining rejection'i bergan. `limit=-1` ham handler'ga yetmay `Query` rejection'i bilan to'xtadi. `DELETE` esa `405` va `allow: GET,HEAD` oldi.

### Extractor nima

Extractor - so'rovning bir qismidan tip yasab beradigan qiymat. Eng ko'p ishlatiladiganlar:

| Extractor | Nimani oladi | Xato holatida |
|---|---|---|
| `Path<T>` | yo'ldagi `{id}` kabi capture'lar (`T`: son, `String`, tuple yoki struct) | 400 |
| `Query<T>` | `?limit=5` kabi query satri (serde orqali) | 400 |
| `Json<T>` | JSON body (`Content-Type: application/json` kerak) | 415, 400 yoki 422 |
| `HeaderMap` | barcha header'lar | xato bo'lmaydi |
| `State<S>` | umumiy holat (77-dars) | sozlash xatosi bo'lsa kompilyatsiya bosqichida |

`Path<(u32, u32)>` bir nechta capture'ni tartib bo'yicha oladi (serverdagi `/fleets/{fleet}/devices/{id}` ga `park 3, qurilma 12` javobi qaytdi). `Path`, `Query` va `Json` ichida serde ishlaydi (75-dars): `Deserialize` derive qilingan istalgan tip extractor ichida turishi mumkin. Shuning uchun `Query<ReadingsQuery>` da `#[serde(default = "default_limit")]` darhol ishlaydi.

Ikki yozuvni ajrating. `Path(id): Path<u32>` pattern argumentda tuple struct'ni ochadi (21-dars), shunda handler ichida `id` to'g'ridan-to'g'ri `u32` bo'ladi. `Json(r): Json<NewReading>` ham shunday. Bu faqat qulaylik, mexanizm bir xil.

## Chuqurroq: Handler trait'i va extractor tartibi

### Ikki trait: FromRequestParts va FromRequest

Har bir extractor ikkita trait'dan birini amalga oshiradi:

- `FromRequestParts` - so'rovning "parts" qismidan (metod, URI, header'lar, extension'lar) o'qiydi, body'ga tegmaydi. `Path`, `Query`, `HeaderMap`, `State` shunday. Ularni istalgancha va istalgan tartibda ishlatish mumkin.
- `FromRequest` - butun so'rovni (body bilan) oladi va uni iste'mol qilishi mumkin. `Json`, `String`, `Bytes`, `Form` shunday. Body oqim (stream) bo'lgani uchun uni faqat bir marta o'qish mumkin.

Natijada qoida: **body'ni iste'mol qiladigan extractor faqat oxirgi argument bo'la oladi.** Tartibni almashtirib ko'rsak, hech qanday "extractor noto'g'ri" xabari chiqmaydi. Bu kod kompilyatsiya bo'lmaydi:

```rust
use axum::{Json, Router, http::HeaderMap, routing::post};
use serde::Deserialize;

#[derive(Deserialize)]
struct NewReading {
    device_id: u32,
}

async fn create(Json(r): Json<NewReading>, headers: HeaderMap) -> String {
    format!("{} {}", r.device_id, headers.len())
}

#[tokio::main]
async fn main() {
    let app = Router::new().route("/readings", post(create));
    let listener = tokio::net::TcpListener::bind("127.0.0.1:0").await.unwrap();
    axum::serve(listener, app).await.unwrap();
}
```

```text
error[E0277]: the trait bound `fn(Json<NewReading>, HeaderMap) -> impl Future<Output = String> {create}: Handler<_, _>` is not satisfied
  --> src/bin/e76b.rs:15:53
   |
15 |     let app = Router::new().route("/readings", post(create));
   |                                                ---- ^^^^^^ the trait `Handler<_, _>` is not implemented for fn item `fn(Json<NewReading>, HeaderMap) -> impl Future<Output = String> {create}`
   |                                                |
   |                                                required by a bound introduced by this call
   |
   = note: Consider using `#[axum::debug_handler]` to improve the error message
```

Xabar muammoni ko'rsatmaydi: shunchaki "`Handler<_, _>` amalga oshirilmagan". Xatoni xuddi shu ko'rinishda `u32` kabi extractor bo'lmagan argument (`async fn get_device(id: u32)`) ham beradi. Buni o'qishni o'rganing: "handler'ning argument tiplaridan biri extractor emas yoki tartib noto'g'ri". axum'ning `macros` feature'ini yoqib (`axum = { version = "0.8.9", features = ["macros"] }`) handler'ga `#[axum::debug_handler]` qo'ysangiz, sabab aniq aytiladi. Bu xabar alohida tekshirilgan:

```text
error: `Json<_>` consumes the request body and thus must be the last argument to the handler function
  --> src/bin/e76d.rs:10:26
   |
10 | async fn create(Json(r): Json<NewReading>, headers: HeaderMap) -> String {
   |                          ^^^^
```

Bu atribut faqat diagnostika uchun: kodning ishlashini o'zgartirmaydi va ishlab chiqish vaqtida handler ustiga vaqtincha qo'yib, xatoni o'qib, keyin olib tashlash mumkin.

### Handler trait'i: modelda qurib ko'ramiz

"Oddiy `async fn` qanday qilib `Handler` bo'ladi?" degan savolga javob blanket implementatsiyalarda. Quyidagi model axum'ning haqiqiy dizaynini qisqartirib takrorlaydi (macro_rules! 72-dars): `FromRequestParts` va `FromRequest<M>` trait'lari, `Path`, `Query`, `Json` extractor'lari, `Handler<T>` trait'i va uni 1-3 argumentli funksiyalar uchun hosil qiluvchi makros, oxirida esa kichik `Router`. U faqat std, serde_json va tokio'dan foydalanadi, shu sabab Playground'da ishlaydi. Farqlar: model so'rov va javobni oddiy struct'lar bilan ifodalaydi, tarmoq yo'q, `Send` bound'lari yo'q.

```rust run
use serde::Deserialize;
use serde::de::DeserializeOwned;
use std::collections::HashMap;
use std::future::Future;
use std::pin::Pin;
use std::str::FromStr;

type BoxFuture = Pin<Box<dyn Future<Output = Response>>>;

struct Parts {
    params: HashMap<String, String>,
    query: HashMap<String, String>,
}

struct Request {
    parts: Parts,
    body: String,
}

struct Response {
    status: u16,
    body: String,
}

#[derive(Debug)]
enum Rejection {
    BadPath(String),
    BadJson(String),
    InvalidJson(String),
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

impl IntoResponse for Rejection {
    fn into_response(self) -> Response {
        match self {
            Rejection::BadPath(m) | Rejection::BadJson(m) => (400, m).into_response(),
            Rejection::InvalidJson(m) => (422, m).into_response(),
        }
    }
}

// Body'ga tegmaydigan extractor'lar: istalgan tartibda, istalgancha.
trait FromRequestParts: Sized {
    fn from_request_parts(parts: &Parts) -> Result<Self, Rejection>;
}

// Body'ni iste'mol qiladigan extractor'lar: faqat oxirgi argument.
trait FromRequest<M = ViaRequest>: Sized {
    fn from_request(req: Request) -> Result<Self, Rejection>;
}

enum ViaParts {}
enum ViaRequest {}

// Har bir FromRequestParts avtomatik FromRequest ham bo'ladi.
impl<T: FromRequestParts> FromRequest<ViaParts> for T {
    fn from_request(req: Request) -> Result<Self, Rejection> {
        T::from_request_parts(&req.parts)
    }
}

struct Path<T>(T);

impl<T: FromStr> FromRequestParts for Path<T> {
    fn from_request_parts(parts: &Parts) -> Result<Self, Rejection> {
        let raw = parts
            .params
            .values()
            .next()
            .map(String::as_str)
            .unwrap_or("");
        raw.parse()
            .map(Path)
            .map_err(|_| Rejection::BadPath(format!("Cannot parse `{raw}`")))
    }
}

struct Query(HashMap<String, String>);

impl FromRequestParts for Query {
    fn from_request_parts(parts: &Parts) -> Result<Self, Rejection> {
        Ok(Query(parts.query.clone()))
    }
}

struct Json<T>(T);

impl<T: DeserializeOwned> FromRequest<ViaRequest> for Json<T> {
    fn from_request(req: Request) -> Result<Self, Rejection> {
        use serde_json::error::Category;
        serde_json::from_str(&req.body)
            .map(Json)
            .map_err(|e| match e.classify() {
                Category::Data => Rejection::InvalidJson(e.to_string()),
                _ => Rejection::BadJson(e.to_string()),
            })
    }
}

trait Handler<T>: Clone + 'static {
    fn call(self, req: Request) -> BoxFuture;
}

// Argumentsiz handler.
impl<F, Fut, Res> Handler<()> for F
where
    F: FnOnce() -> Fut + Clone + 'static,
    Fut: Future<Output = Res> + 'static,
    Res: IntoResponse,
{
    fn call(self, _req: Request) -> BoxFuture {
        Box::pin(async move { self().await.into_response() })
    }
}

// Oxirgidan oldingilar FromRequestParts, oxirgisi FromRequest<M>.
macro_rules! impl_handler {
    ([$($ty:ident),*], $last:ident) => {
        #[allow(non_snake_case)]
        impl<F, Fut, Res, M, $($ty,)* $last> Handler<(M, $($ty,)* $last)> for F
        where
            F: FnOnce($($ty,)* $last) -> Fut + Clone + 'static,
            Fut: Future<Output = Res> + 'static,
            Res: IntoResponse,
            M: 'static,
            $($ty: FromRequestParts + 'static,)*
            $last: FromRequest<M> + 'static,
        {
            fn call(self, req: Request) -> BoxFuture {
                Box::pin(async move {
                    let Request { parts, body } = req;
                    $(
                        let $ty = match $ty::from_request_parts(&parts) {
                            Ok(v) => v,
                            Err(r) => return r.into_response(),
                        };
                    )*
                    let $last = match $last::from_request(Request { parts, body }) {
                        Ok(v) => v,
                        Err(r) => return r.into_response(),
                    };
                    self($($ty,)* $last).await.into_response()
                })
            }
        }
    };
}

impl_handler!([], T1);
impl_handler!([T1], T2);
impl_handler!([T1, T2], T3);

struct Route {
    method: &'static str,
    pattern: &'static str,
    run: Box<dyn Fn(Request) -> BoxFuture>,
}

#[derive(Default)]
struct Router {
    routes: Vec<Route>,
}

impl Router {
    fn route<H, T>(mut self, method: &'static str, pattern: &'static str, h: H) -> Self
    where
        H: Handler<T>,
        T: 'static,
    {
        let run = Box::new(move |req| h.clone().call(req));
        self.routes.push(Route {
            method,
            pattern,
            run,
        });
        self
    }

    async fn handle(&self, method: &str, uri: &str, body: &str) -> Response {
        let (path, query) = uri.split_once('?').unwrap_or((uri, ""));
        let query: HashMap<String, String> = query
            .split('&')
            .filter_map(|kv| kv.split_once('='))
            .map(|(k, v)| (k.to_string(), v.to_string()))
            .collect();
        let mut path_matched = false;
        for r in &self.routes {
            let Some(params) = matches(r.pattern, path) else {
                continue;
            };
            path_matched = true;
            if r.method == method {
                let parts = Parts { params, query };
                return (r.run)(Request {
                    parts,
                    body: body.to_string(),
                })
                .await;
            }
        }
        let status = if path_matched { 405 } else { 404 };
        Response {
            status,
            body: String::new(),
        }
    }
}

fn matches(pattern: &str, path: &str) -> Option<HashMap<String, String>> {
    let (p, s): (Vec<_>, Vec<_>) = (pattern.split('/').collect(), path.split('/').collect());
    if p.len() != s.len() {
        return None;
    }
    let mut params = HashMap::new();
    for (p, s) in p.iter().zip(s) {
        if let Some(name) = p.strip_prefix('{').and_then(|n| n.strip_suffix('}')) {
            params.insert(name.to_string(), s.to_string());
        } else if *p != s {
            return None;
        }
    }
    Some(params)
}

#[derive(Deserialize)]
struct NewReading {
    device_id: u32,
    speed_kmh: f32,
}

async fn ping() -> String {
    "pong".to_string()
}

async fn get_device(Path(id): Path<u32>) -> String {
    format!("qurilma #{id}")
}

async fn list_readings(Path(id): Path<u32>, Query(q): Query) -> String {
    format!(
        "qurilma #{id}, limit={}",
        q.get("limit").map_or("10", |v| v)
    )
}

async fn create_reading(Json(r): Json<NewReading>) -> (u16, String) {
    (
        201,
        format!("saqlandi: {} {} km/h", r.device_id, r.speed_kmh),
    )
}

#[tokio::main(flavor = "current_thread")]
async fn main() {
    let app = Router::default()
        .route("GET", "/ping", ping)
        .route("GET", "/devices/{id}", get_device)
        .route("GET", "/devices/{id}/readings", list_readings)
        .route("POST", "/readings", create_reading);

    let requests = [
        ("GET", "/ping", ""),
        ("GET", "/devices/7", ""),
        ("GET", "/devices/abc", ""),
        ("GET", "/devices/7/readings?limit=5", ""),
        (
            "POST",
            "/readings",
            r#"{"device_id": 7, "speed_kmh": 55.5}"#,
        ),
        ("POST", "/readings", r#"{"device_id": 7,"#),
        ("POST", "/readings", r#"{"device_id": 7}"#),
        ("DELETE", "/devices/7", ""),
        ("GET", "/nope", ""),
    ];
    for (method, uri, body) in requests {
        let res = app.handle(method, uri, body).await;
        println!("{method} {uri} -> {} {}", res.status, res.body);
    }
}
```

```text
GET /ping -> 200 pong
GET /devices/7 -> 200 qurilma #7
GET /devices/abc -> 400 Cannot parse `abc`
GET /devices/7/readings?limit=5 -> 200 qurilma #7, limit=5
POST /readings -> 201 saqlandi: 7 55.5 km/h
POST /readings -> 400 EOF while parsing a value at line 1 column 16
POST /readings -> 422 missing field `speed_kmh` at line 1 column 16
DELETE /devices/7 -> 405 
GET /nope -> 404 
```

Mexanizmni qadam-baqadam o'qing:

1. `impl_handler!([T1], T2)` makrosi `F: FnOnce(T1, T2) -> Fut` ko'rinishidagi har qanday funksiya uchun `Handler<(M, T1, T2)>` ni amalga oshiradi. `T1: FromRequestParts` (oxirgidan oldingilar), `T2: FromRequest<M>` (oxirgisi). Aynan shu bound'lar "body extractor oxirida" qoidasini tip darajasida majburlaydi: `Json` `FromRequestParts` emas, shuning uchun u birinchi argument bo'lsa, `Handler` mavjud bo'lmaydi va yuqoridagi xato chiqadi.
2. `call` ichida argumentlar chapdan o'ngga olinadi. Birinchi muvaffaqiyatsiz extractor `Err(Rejection)` qaytaradi va `return r.into_response()` handler tanasini umuman chaqirmaydi. Chiqishdagi `GET /devices/abc -> 400` va `POST ... -> 422` qatorlari shu yo'l bilan hosil bo'lgan.
3. Nega `Handler<T>` va `M`? Kompilyator `F: FnOnce(A) -> Fut` va `F: FnOnce(A, B) -> Fut` uchun yozilgan ikkita `impl<F> Handler for F` ni to'qnashuvchi deb hisoblaydi (bitta tip nazariy jihatdan ikkala trait'ni amalga oshirishi mumkin, 30-dars: coherence). Trait'ga tip parametri qo'shilsa, ular turli `Handler<(M, T1)>` va `Handler<(M, T1, T2)>` bo'lib, to'qnashuv yo'qoladi. `M` esa `impl<T: FromRequestParts> FromRequest<ViaParts> for T` va `impl FromRequest<ViaRequest> for Json<T>` ni ajratadi: har `FromRequestParts` extractor oxirgi o'rinda ham turaversin, deb. Kompilyator `T` ni argument tiplaridan o'zi chiqaradi, siz hech qachon yozmaysiz.
4. `Router::route` handler'ni `Box<dyn Fn(Request) -> BoxFuture>` ga o'raydi. Shu sababli har xil argumentli handler'lar bitta ro'yxatda turishi mumkin (trait object, 29-dars). axum'da bu `MethodRouter` va `Route` ichida bajariladi, plus tower `Service` sifatida.

Haqiqiy axum'da yana ikkita shart bor: handler future'i `Send` bo'lishi kerak (ya'ni `.await` oralig'ida `Rc` yoki `MutexGuard` ushlab turib bo'lmaydi, 50 va 66-darslar) va `Clone` talabi (`Handler<T, S>: Clone + Send + Sync + Sized + 'static`). Handler'ni 16 argumentgacha yozish mumkin, model esa uchtagacha. Marshrutlash uchun axum `matchit` radix daraxtidan foydalanadi: regex yo'q, shuning uchun `/devices/{id}` va `/devices/export` bir vaqtda bo'lsa statik segment ustun keladi.

### Rejection'lar va ularni qo'lga olish

Har bir extractor o'z `Rejection` tipiga ega (`PathRejection`, `QueryRejection`, `JsonRejection`), u `IntoResponse`ni amalga oshiradi. Standart javoblar matn ko'rinishida (`text/plain`), ya'ni mijoz uchun noqulay. Extractor'ni `Result<T, T::Rejection>` ichiga o'rasangiz, rejection handler'ga o'tadi va javobni o'zingiz shakllantirasiz. Serverdagi `create_checked` handler'i shu yo'ldan boradi:

```text
$ curl -X POST localhost:3076/api/v1/readings -H 'content-type: application/json' -d '{"deviceId":7,"lat":41.3,"lon":69.2,"speedKmh":55.5}'
HTTP/1.1 201 Created
content-type: application/json
content-length: 52

{"deviceId":7,"lat":41.3,"lon":69.2,"speedKmh":55.5}

$ curl -X POST localhost:3076/api/v1/readings -d '{"deviceId":7}'
HTTP/1.1 415 Unsupported Media Type
content-type: text/plain; charset=utf-8
content-length: 54

Expected request with `Content-Type: application/json`

$ curl -X POST localhost:3076/api/v1/readings -H 'content-type: application/json' -d '{"deviceId":7,"lat":1,"lon":2}'
HTTP/1.1 422 Unprocessable Entity
content-type: text/plain; charset=utf-8
content-length: 102

Failed to deserialize the JSON body into the target type: missing field `speedKmh` at line 1 column 30

$ curl -X POST localhost:3076/api/v1/readings/checked -H 'content-type: application/json' -d '{"deviceId":7,"lat":1,"lon":2}'
HTTP/1.1 422 Unprocessable Entity
content-type: text/plain; charset=utf-8
content-length: 118

noto'g'ri JSON: Failed to deserialize the JSON body into the target type: missing field `speedKmh` at line 1 column 30
```

Birinchi so'rov normal 201, ikkinchisi `Content-Type` yo'qligidan 415, uchinchisi 422, to'rtinchisi esa xuddi shu xatoning `create_checked` orqali o'zimiz formatlagan varianti. Rejection'ning `status()` va `body_text()` metodlari borligi qulay: xato matnini mijozga chiqarmay, jurnalga yozib, o'z formatingizni qaytarishingiz mumkin. Barcha xatolarni yagona shaklda (JSON, kod, xabar) qaytarish uchun har extractor'ga qo'lda `Result` yozmay, o'z extractor'ingiz yoki umumiy xato tipi kerak: bu keyingi darsning mavzusi (77).

Yana bir narsa: `String`, `Bytes` va `Json` kabi extractor'lar body'ni xotiraga to'liq o'qiydi. axum default holatda body hajmini 2 MB bilan cheklaydi (`DefaultBodyLimit`), shuning uchun kattaroq telemetriya paketini qabul qiladigan endpoint'da limitni ongli ravishda oshirish yoki oqim bilan o'qish kerak.

## Misol: marshrut daraxti va so'rov yo'li

Quyidagi diagramma bitta so'rov handler'gacha va javobgacha qanday o'tishini ko'rsatadi:

```mermaid
flowchart LR
    A[So'rov] --> B[Router: yo'l mos keladimi]
    B -->|mos emas| F[fallback: 404]
    B --> C[MethodRouter: metod mosmi]
    C -->|mos emas| M[405 + Allow]
    C --> D[Extractor'lar chapdan o'ngga]
    D -->|Rejection| R[rejection javobi: 400, 415, 422]
    D --> H[Handler tanasi]
    H --> I[IntoResponse -> HTTP javob]
```

Misolda har bosqich server chiqishidan ko'rinadi: `/yoq` -> fallback (starter kodda bo'sh 404, yechimda JSON), `DELETE` -> 405, `abc` -> rejection (400), qolgani handler tanasiga yetadi. Topshiriqdagi starter kodni o'zingiz ishga tushirib, `/devices/abc/readings` ga so'rov yuborsangiz, handler `unwrap()` da panic qiladi, ulanish javobsiz uziladi va server log'ida panic xabari chiqadi. Panic qilgan handler butun servisni yiqitmaydi (faqat shu task to'xtaydi), lekin mijoz xato javob o'rniga bo'sh javob oladi. Tipli extractor bu holatni `400` ga aylantiradi.

## Qachon qo'llamaslik kerak

- **Extractor ichida og'ir biznes mantiq.** Extractor so'rovdan tip yasashi kerak (parse, autentifikatsiya tokenini o'qish). Unga ma'lumotlar bazasi so'rovi yoki murakkab qoidalarni yashirish handler imzosini yolg'on "toza" qiladi va testlashni qiyinlashtiradi. Bunday ishlar service qatlamida bo'lsin.
- **Juda ko'p argumentli handler.** Beshta-oltita extractor handler'ni o'qib bo'lmaydigan qiladi. Bu odatda handler ko'p ish qilayotganining belgisi: bir nechta `Path` va `Query` maydonlarini bitta struct'ga yig'ing yoki ishni bo'ling.
- **Faqat 400/422 matnini mijozga berish.** Standart rejection matnlari ichki tipni ochib qo'yishi va formati o'zgarishi mumkin (matn, JSON emas). Ommaviy API uchun ularni o'zingizning xato formatingizga o'giring.
- **Marshrutlarni dinamik qo'shish.** `Router` startup'da quriladi va o'zgarmaydi. Runtime'da marshrutlarni qo'shib-olib turadigan dizayn (plagin tizimi) kerak bo'lsa, bitta wildcard marshrut va ichki o'z dispatcher'i ma'qul.
- **`#[debug_handler]` ni doimiy qoldirish.** U faqat diagnostika uchun va `macros` feature'ini talab qiladi, ishlab chiqarish kodiga kerak emas.

## Boshqa tillar bilan: Express va NestJS

Express'da handler `(req, res, next)` oladi va hamma narsa `req` ichida tipsiz turadi; validatsiyani o'zingiz yoki middleware (`express-validator`, zod) bajarasiz. Xato bo'lsa `next(err)` yoki `res.status().json()`. axum'da validatsiya handler'ga kirishdan oldin, tip tizimi darajasida: handler ichiga faqat to'g'ri tipdagi qiymat kiradi. NestJS'dagi `@Param('id', ParseIntPipe)` axum'dagi `Path<u32>` ga to'g'ri keladi, farqi: dekorator va pipe emas, funksiya imzosi, va tekshiruv reflection'siz, kompilyatsiya vaqtida hosil qilingan kodda.

Ikkinchi farq: Express'da marshrutlash tartibi muhim (birinchi mos kelgan middleware/route yutadi, `/devices/:id` `/devices/export` ni yutib yuborishi mumkin). axum'da marshrutlar daraxtga joylanadi va statik segment capture'dan ustun (`/devices/export` va `/devices/{id}` birga tursa, `export` o'z handler'iga boradi, buni sinab ko'rdik), ziddiyat esa startup'da panic. Go'da `http.ServeMux` 1.22 dan boshlab `GET /devices/{id}` sintaksisini qo'llaydi, `r.PathValue("id")` esa baribir matn qaytaradi va parse qilish sizning ishingiz.

## Xulosa

- axum servisi uch qismdan iborat: `Router` (marshrutlar), handler (`async fn`) va `axum::serve`. 0.8 da capture `{id}` shaklida, `:id` panic beradi.
- Handler argumentlari extractor'lardir: `Path`, `Query`, `Json` so'rovdan tipli qiymat oladi, xato bo'lsa handler tanasi ishga tushmaydi va rejection javobga aylanadi (400, 415, 422).
- `FromRequestParts` body'ga tegmaydi, `FromRequest` uni iste'mol qiladi, shuning uchun body extractor faqat oxirgi argument bo'ladi. Buzilsa, o'qish qiyin `Handler<_, _>` xatosi chiqadi: `#[debug_handler]` sababini aniq ko'rsatadi.
- `Handler<T>` blanket impl'lari va makros orqali oddiy funksiyalarga beriladi; qo'shimcha `T` va `M` parametrlari coherence to'qnashuvlarini oldini oladi.
- Bir yo'l va bir metodning takrori, eski `:id` sintaksisi startup'da panic qiladi: ziddiyatlar birinchi so'rovdan oldin chiqadi.
- `Result<T, T::Rejection>` rejection'ni handler'ga uzatadi; bir xil shakldagi xato javoblari uchun umumiy xato tipi kerak (77-dars).
