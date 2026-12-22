---
n: 82
slug: config-redis-http
title: "Konfiguratsiya, Redis va tashqi HTTP so'rovlar"
summary: "Muhit o'zgaruvchilaridan tipli konfiguratsiya (xatolarni yig'ish, Secret), redis-rs bilan cache-aside va rate limit, reqwest bilan timeout, status tekshiruvi va qayta urinish; kesh yo'qolsa ham servis ishlashi."
duration: 55
sources:
  - id: redis-rs
    note: "ConnectionManager (qayta ulanish xatti-harakati), AsyncCommands (get, set_ex, incr, ttl) va redis::pipe().atomic() hujjatlari"
  - id: reqwest
    note: "Client hujjati (ichki connection pool, qayta ishlatish), ClientBuilder::timeout va connect_timeout (standart: timeout yo'q), Response::error_for_status, Error::is_timeout"
  - id: rust-std
    note: "std::env::var va VarError, str::parse va FromStr, fmt::Debug trait'i"
quiz:
  - q: "Har handler ichida `reqwest::Client::new()` chaqirish nima uchun yomon, va to'g'ri usul qaysi?"
    options:
      - "Farqi yo'q: `Client` yengil qiymat, ulanishlar pool'i esa jarayon bo'yicha global saqlanadi"
      - "Har safar yangi ulanish pool'i ochiladi; bitta `Client`ni `AppState`da saqlab `clone()` qilish kerak"
      - "`Client` faqat bitta `send()` ga mo'ljallangan, shuning uchun uni `OnceCell` dan qayta yaratish kerak"
      - "Har safar yaratish yaxshi emas, `Client`ni `Arc<Mutex<Client>>` qilib, navbat bilan ishlatish kerak"
    answer: 1
    explain: "Hujjat: Client ichki connection pool'ni saqlaydi va uni qayta ishlatish tavsiya etiladi; har so'rovda yangi Client TCP va TLS ulanishini qaytadan o'rnatadi. `Rc` yoki `Arc` ga o'rash shart emas, chunki u o'zi ichida `Arc` ishlatadi. Shuning uchun `AppState` ichida oddiy maydon va `Clone` yetadi."
  - q: "`reqwest::Client::new()` bilan yaratilgan mijoz tashqi servis javob bermay qo'ygan paytda nima qiladi?"
    options:
      - "Standart 30 soniyalik umumiy timeout ishlab, so'rov `Err` bilan tugaydi"
      - "`connect_timeout` standartda 5 soniya, shu muddat o'tgach server javobi ham boshqa kutilmaydi"
      - "Ulanishda javob bo'lmasa, `send()` birinchi urinishdayoq darhol `Err` qaytaradi"
      - "Umumiy timeout yo'q, so'rov cheksiz kutishi mumkin: uni o'zingiz qo'yishingiz kerak"
    answer: 3
    explain: "reqwest hujjati: umumiy so'rov timeout'i va o'qish timeout'i uchun standart 'timeout yo'q'; `connect_timeout` ham standartda `None`. Shuning uchun `ClientBuilder::timeout(...)` va `connect_timeout(...)` ni o'zingiz qo'yishingiz kerak. Sekin tashqi servis butun handler'ni, undan esa tokio task'larni va ulanishlarni band qilib qo'yadi."
  - q: "`http.get(url).send().await?` muvaffaqiyatli tugadi, lekin server `503` qaytargan edi. Nima uchun xato chiqmadi va nima qilish kerak?"
    options:
      - "`send()` faqat tarmoq xatosida `Err`; status uchun `error_for_status()` kerak"
      - "`503` `reqwest` da faqat HTTPS ulanishda xato sanaladi, HTTP'da esa oddiy javob"
      - "`?` status kodini ham tekshiradi, demak server aslida `200` yuborgan"
      - "`send()` 5xx da `Err` qaytaradi, faqat `.await` qilingan `bytes()` dan keyin ko'rinadi"
    answer: 0
    explain: "HTTP darajasidagi xato (4xx, 5xx) transport xatosi emas. Demoda `error_for_status()` dan keyin `503` `reqwest::Error` bo'ldi va `e.status()` orqali qayta urinish qarori qabul qilindi. Uni unutsangiz, xato javob tanasini JSON deb parse qilishga urinasiz va chalg'ituvchi xato olasiz."
  - q: "Kesh (Redis) vaqtincha ishlamay qoldi. Geokodlash handler'i qanday harakat qilishi kerak?"
    options:
      - "`500` qaytarishi: kesh ishlamasa, javobning to'g'riligiga ishonib bo'lmaydi"
      - "Redis qayta ulanguncha so'rovni kutdirib, ulanishga urinaverishi"
      - "Xatoni log qilib, ma'lumotni asl manbadan olib, ishlashda davom etishi"
      - "Xotiradagi global `HashMap`ga o'tib, undagi qiymatlarni asosiy manba qilishi"
    answer: 2
    explain: "Cache-aside'da asl manba haqiqat. Demoda `REDIS_URL` noto'g'ri bo'lganda servis keshsiz ishga tushdi va so'rovlar to'g'ri javob berdi. Istisno: rate limit kabi xavfsizlik funksiyasi keshga tayansa, 'fail open' yoki 'fail closed' ni ongli tanlang."
  - q: "Rate limit uchun `INCR key` va keyin alohida `EXPIRE key 10` yuborildi. Muammo nima va yechim qaysi?"
    options:
      - "Muammo yo'q: bitta ulanishdan ketma-ket yuborilgan Redis buyruqlari atomik bajariladi"
      - "`INCR` parallel chaqiruvlarda qiymat yo'qotadi, shuning uchun `GET` va `SET` ishlatish kerak"
      - "`EXPIRE` har so'rovda oynani uzaytiradi, yechim: `INCR` dan oldin `PERSIST` ni yuborish"
      - "Orada yiqilsa, kalit TTL'siz qoladi: `MULTI/EXEC` ichida `INCR` va `EXPIRE ... NX` kerak"
    answer: 3
    explain: "Ikki alohida chaqiruv atomik emas: `INCR` bajarilib `EXPIRE` bajarilmasa, kalit TTL'siz qoladi va mijoz abadiy bloklanadi. `redis::pipe().atomic()` ularni MULTI/EXEC ichiga oladi; `EXPIRE key 10 NX` TTL'ni faqat kalitda yo'q bo'lsa o'rnatadi (Redis 7.0 dan), shuning uchun oyna har so'rovda uzaymaydi. Lua skripti ham ishlaydi (bu darsda sinalmagan)."
  - q: "`Config::from_lookup` birinchi xatoda to'xtamasdan hamma xatoni `Vec`ga yig'adi. Nima uchun, va `Secret` o'rami nima uchun?"
    options:
      - "Birinchi xatoda `?` qaytarib bo'lmagani uchun yig'iladi; `Secret` esa parolni xotirada tozalaydi"
      - "Hamma xato bir urinishda ko'rinadi; `Secret` esa parolni `{:?}` logiga tushishdan yashiradi"
      - "`Vec` ga yig'ish `Result` dan tez ishga tushadi; `Secret` esa env o'qishni keshlaydi"
      - "Hamma xato bir urinishda ko'rinadi; `Secret` esa parolni xotirada shifrlab saqlab turadi"
    answer: 1
    explain: "Konfiguratsiya xatosi ishga tushirishda chiqadi va ko'p sozlama noto'g'ri bo'lishi mumkin: hammasini bir martada ko'rsatish deploy tsiklini qisqartiradi (ketma-ket 3 marta deploy qilib topish o'rniga). `Secret` `Debug`ni qayta yozib `Secret(***)` chop etadi: bu faqat chop etishni yashiradi, shifrlamaydi; qiymatga `expose()` orqali ongli ravishda murojaat qilinadi."
task:
  title: "Konfiguratsiyani ishga tushirishda tekshirish"
  prompt: |
    Starter'dagi `Config::from_lookup` faqat sonni parse qiladi: `REDIS_URL="http://cache:6379"` va `REQUEST_TIMEOUT_MS="0"` ham qabul qilinadi, servis esa keyinroq tushunarsiz xato bilan yiqiladi.

    `from_lookup` ichiga ikkita tekshiruv qo'shing: (1) `REDIS_URL` `redis://` yoki `rediss://` bilan boshlanishi kerak; (2) `REQUEST_TIMEOUT_MS` 1 dan 60000 gacha bo'lishi kerak. Ikkala xato ham `errors` vektoriga yig'ilsin (birinchisida to'xtamang), xabarlarda kalit nomi va berilgan qiymat ko'rinsin. `main` ni va `ConfigError` turini o'zgartirmang.

    Cargo.toml kerak emas: faqat std.
  lang: rust
  starter: |
    use std::collections::HashMap;
    use std::fmt;

    #[derive(Debug)]
    struct Config {
        redis_url: String,
        request_timeout_ms: u64,
    }

    #[derive(Debug)]
    enum ConfigError {
        Invalid { key: &'static str, reason: String },
    }

    impl fmt::Display for ConfigError {
        fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
            let ConfigError::Invalid { key, reason } = self;
            write!(f, "{key}: {reason}")
        }
    }

    impl Config {
        fn from_lookup(get: impl Fn(&str) -> Option<String>) -> Result<Config, Vec<ConfigError>> {
            let mut errors = Vec::new();

            let redis_url = get("REDIS_URL").unwrap_or_else(|| "redis://127.0.0.1/".to_string());

            let request_timeout_ms = match get("REQUEST_TIMEOUT_MS") {
                None => 3000,
                Some(v) => v.parse().unwrap_or_else(|e: std::num::ParseIntError| {
                    errors.push(ConfigError::Invalid {
                        key: "REQUEST_TIMEOUT_MS",
                        reason: e.to_string(),
                    });
                    3000
                }),
            };

            if errors.is_empty() {
                Ok(Config {
                    redis_url,
                    request_timeout_ms,
                })
            } else {
                Err(errors)
            }
        }
    }

    fn main() {
        let env: HashMap<&str, &str> = HashMap::from([
            ("REDIS_URL", "http://cache:6379"),
            ("REQUEST_TIMEOUT_MS", "0"),
        ]);
        match Config::from_lookup(|k| env.get(k).map(|v| v.to_string())) {
            Ok(c) => println!(
                "qabul qilindi: {} / {} ms",
                c.redis_url, c.request_timeout_ms
            ),
            Err(errors) => {
                for e in &errors {
                    println!("xato: {e}");
                }
            }
        }
    }
  solution: |
    use std::collections::HashMap;
    use std::fmt;

    #[derive(Debug)]
    struct Config {
        redis_url: String,
        request_timeout_ms: u64,
    }

    #[derive(Debug)]
    enum ConfigError {
        Invalid { key: &'static str, reason: String },
    }

    impl fmt::Display for ConfigError {
        fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
            let ConfigError::Invalid { key, reason } = self;
            write!(f, "{key}: {reason}")
        }
    }

    impl Config {
        fn from_lookup(get: impl Fn(&str) -> Option<String>) -> Result<Config, Vec<ConfigError>> {
            let mut errors = Vec::new();

            let redis_url = get("REDIS_URL").unwrap_or_else(|| "redis://127.0.0.1/".to_string());
            if !(redis_url.starts_with("redis://") || redis_url.starts_with("rediss://")) {
                errors.push(ConfigError::Invalid {
                    key: "REDIS_URL",
                    reason: format!(
                        "redis:// yoki rediss:// bilan boshlanishi kerak, berilgan: {redis_url}"
                    ),
                });
            }

            let request_timeout_ms = match get("REQUEST_TIMEOUT_MS") {
                None => 3000,
                Some(v) => v.parse().unwrap_or_else(|e: std::num::ParseIntError| {
                    errors.push(ConfigError::Invalid {
                        key: "REQUEST_TIMEOUT_MS",
                        reason: e.to_string(),
                    });
                    3000
                }),
            };

            if !(1..=60_000).contains(&request_timeout_ms) {
                errors.push(ConfigError::Invalid {
                    key: "REQUEST_TIMEOUT_MS",
                    reason: format!("1 dan 60000 gacha bo'lishi kerak, berilgan: {request_timeout_ms}"),
                });
            }

            if errors.is_empty() {
                Ok(Config {
                    redis_url,
                    request_timeout_ms,
                })
            } else {
                Err(errors)
            }
        }
    }

    fn main() {
        let env: HashMap<&str, &str> = HashMap::from([
            ("REDIS_URL", "http://cache:6379"),
            ("REQUEST_TIMEOUT_MS", "0"),
        ]);
        match Config::from_lookup(|k| env.get(k).map(|v| v.to_string())) {
            Ok(c) => println!(
                "qabul qilindi: {} / {} ms",
                c.redis_url, c.request_timeout_ms
            ),
            Err(errors) => {
                for e in &errors {
                    println!("xato: {e}");
                }
            }
        }
    }
  solutionNotes: |
    - Tekshiruvlar `errors.push(...)` bilan yig'iladi va `return Err(...)` ishlatilmaydi: shunda ikkala xato bir urinishda chiqadi.
    - `(1..=60_000).contains(&x)` chegarani aniq ifodalaydi. Standart qiymat (3000) ham shu tekshiruvdan o'tadi, ya'ni berilmagan o'zgaruvchi xato bermaydi.
    - Parse xatosida standart qiymat (3000) qo'yiladi. U diapazon ichida, shuning uchun bitta noto'g'ri qiymat bitta xabar beradi.
    - Xato matnida qiymat chiqadi. Maxfiy kalitlar (parol, token) uchun qiymatni xabarga qo'shmang yoki `Secret` ishlating.
    - Haqiqiy dasturda `from_lookup(|k| std::env::var(k).ok())` chaqiriladi, test esa `HashMap` bilan.
  checklist:
    - "`redis://` yoki `rediss://` bilan boshlanmagan URL xato beradi"
    - "`REQUEST_TIMEOUT_MS` 1..=60000 oralig'idan tashqarida xato beradi"
    - "Ikkala xato bitta urinishda `Vec`da yig'iladi"
    - "Xato xabarida kalit nomi va berilgan qiymat bor"
    - "`main` va `ConfigError` o'zgarmagan"
---

## Muammo

Servis ishga tushgach, uch xil tashqi narsa bilan gaplashadi: sozlamalar (port, baza manzili, parol), tez ma'lumot ombori (kesh, hisoblagichlar) va boshqa servislar (geokoder, to'lov, SMS). Uchalasida ham "ish bor-yo'g'ini" tekshirish yetmaydi, chunki tashqi dunyo sekin, vaqtincha yiqiladigan va noto'g'ri sozlangan bo'ladi.

Sozlamalarda klassik xato: `DATABASE_URL` yozilmagan, servis ishga tushadi va birinchi so'rovdagina yiqiladi; yoki `PORT=abc` jimgina `0` ga aylanadi. Ikkinchi xato: parol `println!("{config:?}")` orqali logga tushadi. Redis'da: kesh yiqilganda butun servis yiqiladi, garchi kesh faqat tezlashtirish uchun bo'lsa. Tashqi HTTP'da: `reqwest` standartda timeout qo'ymaydi, shuning uchun sekin geokoder sizning butun handler'laringizni to'xtatadi; `503` javobi esa xato emas, oddiy `Ok` bo'lib qaytadi.

Node.js'da bular `dotenv` + `process.env`, `ioredis` va `axios`/`fetch` bilan hal qilinadi; Go'da `os.Getenv`, `go-redis` va `http.Client{Timeout: ...}` bilan. Rust'da qoidalar o'sha, lekin tip tizimi bir nechta narsani ishga tushirishdan oldin ushlaydi. Bu dars (avtopark monitoring servisi misolida) konfiguratsiyani tipli yuklashni, redis-rs bilan cache-aside va rate limit'ni, reqwest bilan timeout, status tekshiruvi va qayta urinishni ko'rsatadi; oxirida hammasi bitta axum servisiga yig'iladi.

## Asosiy g'oya

### Tipli konfiguratsiya

12-factor yondashuvida sozlamalar muhit o'zgaruvchilarida turadi: kod bir xil, muhit (lokal, staging, production) o'zgaradi. Muammo shundaki, `std::env::var` doim `String` (yoki `VarError`) beradi. Tavsiya: ishga tushishning boshida hamma o'zgaruvchini bir joyda o'qib, tipli `Config` struct'ga aylantirish, va xato bo'lsa **butun ro'yxatni** ko'rsatib to'xtash. Shunda kodning qolgan qismi `config.http_port: u16` bilan ishlaydi va "bu satr portmi yoki yo'qmi" degan savol yo'qoladi.

Uch qoida: (1) xatolarni birinchisida to'xtatmasdan yig'ish: deploy qilayotgan odam uch xatoni uch marta emas, bir marta ko'radi; (2) manbani funksiya sifatida berish (`impl Fn(&str) -> Option<String>`), shunda test va Playground'da `HashMap` ishlatiladi, haqiqiy dasturda esa `|k| std::env::var(k).ok()`; (3) maxfiy qiymatni `Secret` o'ramiga solish va uning `Debug`ini qo'lda yozish. Model std bilan yozilgan va Playground'da ishlaydi:

```rust run
use std::collections::HashMap;
use std::fmt;

// Maxfiy qiymat: Debug va log'da hech qachon chiqmaydi.
struct Secret(String);

impl Secret {
    fn expose(&self) -> &str {
        &self.0
    }
}

impl fmt::Debug for Secret {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        f.write_str("Secret(***)")
    }
}

#[derive(Debug)]
struct Config {
    http_port: u16,
    database_url: Secret,
    redis_url: String,
    request_timeout_ms: u64,
}

#[derive(Debug, PartialEq)]
enum ConfigError {
    Missing(&'static str),
    Invalid {
        key: &'static str,
        value: String,
        reason: String,
    },
}

impl fmt::Display for ConfigError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            ConfigError::Missing(k) => write!(f, "{k}: majburiy, lekin berilmagan"),
            ConfigError::Invalid { key, value, reason } => {
                write!(f, "{key}={value:?}: {reason}")
            }
        }
    }
}

impl Config {
    // Manba funksiya sifatida beriladi: haqiqiy dasturda |k| std::env::var(k).ok().
    fn from_lookup(get: impl Fn(&str) -> Option<String>) -> Result<Config, Vec<ConfigError>> {
        let mut errors = Vec::new();

        fn parse<T: std::str::FromStr>(
            get: &impl Fn(&str) -> Option<String>,
            key: &'static str,
            default: T,
            errors: &mut Vec<ConfigError>,
        ) -> T
        where
            T::Err: fmt::Display,
        {
            match get(key) {
                None => default,
                Some(v) => v.parse().unwrap_or_else(|e: T::Err| {
                    errors.push(ConfigError::Invalid {
                        key,
                        value: v.clone(),
                        reason: e.to_string(),
                    });
                    default
                }),
            }
        }

        let http_port = parse(&get, "HTTP_PORT", 8080u16, &mut errors);
        let request_timeout_ms = parse(&get, "REQUEST_TIMEOUT_MS", 3000u64, &mut errors);
        let redis_url = get("REDIS_URL").unwrap_or_else(|| "redis://127.0.0.1/".to_string());
        let database_url = match get("DATABASE_URL") {
            Some(v) => Secret(v),
            None => {
                errors.push(ConfigError::Missing("DATABASE_URL"));
                Secret(String::new())
            }
        };

        if errors.is_empty() {
            Ok(Config {
                http_port,
                database_url,
                redis_url,
                request_timeout_ms,
            })
        } else {
            Err(errors)
        }
    }
}

fn env_of(pairs: &[(&str, &str)]) -> impl Fn(&str) -> Option<String> {
    let map: HashMap<String, String> = pairs
        .iter()
        .map(|(k, v)| (k.to_string(), v.to_string()))
        .collect();
    move |k| map.get(k).cloned()
}

fn main() {
    let ok = env_of(&[
        ("DATABASE_URL", "postgres://app:sir@db/fleet"),
        ("HTTP_PORT", "3000"),
    ]);
    match Config::from_lookup(ok) {
        Ok(c) => {
            println!("{c:?}");
            println!(
                "port {}, redis {}, timeout {} ms",
                c.http_port, c.redis_url, c.request_timeout_ms
            );
            println!("ulanish satri uzunligi: {}", c.database_url.expose().len());
        }
        Err(e) => println!("xato: {e:?}"),
    }

    let bad = env_of(&[("HTTP_PORT", "99999"), ("REQUEST_TIMEOUT_MS", "tez")]);
    if let Err(errors) = Config::from_lookup(bad) {
        println!("{} ta xato:", errors.len());
        for e in &errors {
            println!("  {e}");
        }
    }
}
```

```text
Config { http_port: 3000, database_url: Secret(***), redis_url: "redis://127.0.0.1/", request_timeout_ms: 3000 }
port 3000, redis redis://127.0.0.1/, timeout 3000 ms
ulanish satri uzunligi: 27
3 ta xato:
  HTTP_PORT="99999": number too large to fit in target type
  REQUEST_TIMEOUT_MS="tez": invalid digit found in string
  DATABASE_URL: majburiy, lekin berilmagan
```

Birinchi stsenariyda `database_url: Secret(***)` chiqdi: `{c:?}` bilan butun struct logga yozilsa ham parol ko'rinmaydi. Qiymatning o'ziga faqat `expose()` orqali, ongli ravishda murojaat qilinadi. Ikkinchi stsenariyda uch xato bir vaqtda chiqdi: port `u16` ga sig'madi, timeout son emas, `DATABASE_URL` yo'q. `parse` funksiyasi generik (`T: FromStr`), shuning uchun `u16` va `u64` uchun bitta kod yetadi.

Tayyor kutubxonalar ham bor (`.env` fayllarini o'qish, serde bilan env'ni struct'ga yuklash), lekin bu darsda ular tekshirilmagan; 75-darsdagi `serde` bilan o'zingiz ham shu yo'ldan borishingiz mumkin. Asosiy qoida kutubxonaga bog'liq emas: ishga tushishda tekshirish, tip bilan ishlash, maxfiylikni yashirish.

### Redis: cache-aside va hisoblagich

`redis` kutubxonasining asinxron API'si `tokio-comp` feature'ini talab qiladi, `ConnectionManager` esa `connection-manager` feature'ini (bu darsdagi kod ikkalasi bilan lokal sinalgan; Playground'da `redis` yo'q). `ConnectionManager` bitta ulanishni ko'p task orasida ulashadi (`Clone` arzon) va ulanish uzilsa, hujjatga ko'ra, xatoni sizga qaytaradi va fonda qayta ulanishni boshlaydi. Shuning uchun uni `AppState`da saqlash va handler'larda `clone()` qilish kifoya.

**Cache-aside** (lazy loading): avval keshdan o'qiladi; topilmasa asl manbadan olinadi va TTL bilan keshga yoziladi. Yozishda (agar ma'lumot o'zgarsa) kalit o'chiriladi yoki yangilanadi. Qiymat `serde_json` bilan satrga aylantiriladi: Redis uchun u shunchaki baytlar. TTL (`set_ex`) har doim qo'yiladi, aks holda kesh abadiy to'lib boradi va eski ma'lumotni saqlaydi.

**Rate limit** (fixed window): har mijoz uchun kalit, `INCR` bilan sanaladi, birinchi chaqiruvda `EXPIRE` o'rnatiladi, hisoblagich chegaradan oshsa `429`. Ikkala buyruqni alohida yuborish noto'g'ri (quiz'ga qarang): `INCR` dan keyin jarayon yiqilsa, kalit TTL'siz qoladi. To'g'ri yo'l: `redis::pipe().atomic()` bilan `MULTI/EXEC`, va `EXPIRE key 10 NX` (TTL faqat yo'q bo'lsa o'rnatiladi, Redis 7.0 dan).

### reqwest: Client, timeout, status, qayta urinish

`reqwest::Client` ichida connection pool bor va u `Arc` ishlatadi: bitta Client yaratib, hamma joyda qayta ishlating. Timeout'lar standart bo'yicha **o'rnatilmagan** (hujjat: "Default is no timeout"), shuning uchun `ClientBuilder` da `connect_timeout` va umumiy `timeout` ni o'zingiz qo'ying. `send().await?` faqat transport xatolarida `Err` beradi; 4xx/5xx esa `Ok(Response)` bo'lib keladi va `error_for_status()` chaqirilmaguncha xato emas. Qayta urinish faqat **vaqtincha** xatolarda (5xx, timeout, ulanish xatosi) va faqat **idempotent** so'rovda (GET) mantiqli; bir xil `POST` ni qayta yuborish takror buyurtma yaratishi mumkin (bunda idempotentlik kaliti kerak, 80-darsdagi `ON CONFLICT` g'oyasi).

## Chuqurroq: hammasi birga ishlaydi

Quyidagi dastur ichida tashqi servis (mock) ham bor: `flaky` raqam uchun dastlabki ikki chaqiruvga `503` beradi, `/slow` esa 2 soniya kutadi. Redis lokal 7.0 da, `reqwest` va `redis` lokal sinalgan (Playground'da yo'q, shuning uchun bu `run` bloki emas):

```rust
use axum::{Json, Router, extract::Path, http::StatusCode, routing::get};
use redis::AsyncCommands;
use redis::aio::ConnectionManager;
use serde::{Deserialize, Serialize};
use serde_json::json;
use std::sync::atomic::{AtomicU32, Ordering};
use std::time::Duration;

// --- Tashqi servis (mock): "flaky" raqam uchun dastlabki ikki chaqiruv 503 beradi ---
static FLAKY_CALLS: AtomicU32 = AtomicU32::new(0);

async fn geo(Path(plate): Path<String>) -> Result<Json<serde_json::Value>, StatusCode> {
    if plate == "flaky" && FLAKY_CALLS.fetch_add(1, Ordering::SeqCst) < 2 {
        return Err(StatusCode::SERVICE_UNAVAILABLE);
    }
    Ok(Json(json!({ "plate": plate, "city": "Toshkent" })))
}

async fn slow() -> &'static str {
    tokio::time::sleep(Duration::from_secs(2)).await;
    "kech"
}

async fn start_mock() {
    let app = Router::new()
        .route("/geo/{plate}", get(geo))
        .route("/slow", get(slow));
    let listener = tokio::net::TcpListener::bind("127.0.0.1:3084")
        .await
        .unwrap();
    tokio::spawn(async move { axum::serve(listener, app).await.unwrap() });
}

// --- reqwest: bitta Client, timeout'lar, status tekshiruvi va qayta urinish ---
#[derive(Debug, Serialize, Deserialize, PartialEq)]
struct Geo {
    plate: String,
    city: String,
}

async fn fetch_geo(http: &reqwest::Client, plate: &str) -> Result<Geo, reqwest::Error> {
    let url = format!("http://127.0.0.1:3084/geo/{plate}");
    http.get(url)
        .send()
        .await?
        .error_for_status()?
        .json::<Geo>()
        .await
}

// Faqat idempotent GET va faqat vaqtinchalik xatolarda (5xx, timeout, ulanish).
async fn fetch_with_retry(http: &reqwest::Client, plate: &str) -> Result<Geo, reqwest::Error> {
    let mut attempt = 0;
    loop {
        attempt += 1;
        match fetch_geo(http, plate).await {
            Ok(g) => return Ok(g),
            Err(e) if attempt < 3 && is_transient(&e) => {
                println!("  urinish {attempt} muvaffaqiyatsiz: {e}");
                tokio::time::sleep(Duration::from_millis(50 * attempt)).await;
            }
            Err(e) => return Err(e),
        }
    }
}

fn is_transient(e: &reqwest::Error) -> bool {
    e.is_timeout() || e.is_connect() || e.status().is_some_and(|s| s.is_server_error())
}

// --- Redis: cache-aside ---
async fn cached_geo(
    redis: &mut ConnectionManager,
    http: &reqwest::Client,
    plate: &str,
) -> anyhow::Result<(Geo, &'static str)> {
    let key = format!("r082:geo:{plate}");
    let hit: Option<String> = redis.get(&key).await?;
    if let Some(s) = hit {
        return Ok((serde_json::from_str(&s)?, "cache"));
    }
    let geo = fetch_with_retry(http, plate).await?;
    let _: () = redis.set_ex(&key, serde_json::to_string(&geo)?, 60).await?;
    Ok((geo, "http"))
}

// --- Redis: "fixed window" rate limit ---
// INCR va EXPIRE ... NX bitta MULTI/EXEC ichida: ikkisi orasida uzilish bo'lmaydi.
// EXPIRE NX Redis 7.0 dan beri bor: TTL faqat kalitda hali yo'q bo'lsa o'rnatiladi.
async fn allow(
    redis: &mut ConnectionManager,
    client_id: &str,
    limit: i64,
) -> redis::RedisResult<bool> {
    let key = format!("r082:rl:{client_id}");
    let (n, _): (i64, bool) = redis::pipe()
        .atomic()
        .incr(&key, 1)
        .cmd("EXPIRE")
        .arg(&key)
        .arg(10)
        .arg("NX")
        .query_async(redis)
        .await?;
    Ok(n <= limit)
}

#[tokio::main]
async fn main() -> anyhow::Result<()> {
    start_mock().await;
    let client = redis::Client::open("redis://127.0.0.1/")?;
    let mut redis = ConnectionManager::new(client).await?;
    let _: () = redis
        .del(&["r082:geo:01A123BC", "r082:geo:flaky", "r082:rl:mijoz-1"])
        .await?;

    let http = reqwest::Client::builder()
        .connect_timeout(Duration::from_millis(300))
        .timeout(Duration::from_millis(500))
        .build()?;

    println!("--- cache-aside");
    for _ in 0..2 {
        let (g, src) = cached_geo(&mut redis, &http, "01A123BC").await?;
        println!("{} -> {} ({src})", g.plate, g.city);
    }
    let ttl: i64 = redis.ttl("r082:geo:01A123BC").await?;
    println!("TTL 60 dan oshmaydi: {}", ttl <= 60 && ttl > 0);

    println!("--- retry");
    let (g, src) = cached_geo(&mut redis, &http, "flaky").await?;
    println!(
        "{} -> {} ({src}), tashqi servis chaqiruvlari: {}",
        g.plate,
        g.city,
        FLAKY_CALLS.load(Ordering::SeqCst)
    );

    println!("--- timeout");
    match http.get("http://127.0.0.1:3084/slow").send().await {
        Ok(r) => println!("javob: {}", r.status()),
        Err(e) => println!(
            "is_timeout={} is_connect={}",
            e.is_timeout(),
            e.is_connect()
        ),
    }

    println!("--- rate limit (3 ta ruxsat)");
    for i in 1..=5 {
        let ok = allow(&mut redis, "mijoz-1", 3).await?;
        println!("so'rov {i}: {}", if ok { "o'tdi" } else { "429" });
    }
    let ttl: i64 = redis.ttl("r082:rl:mijoz-1").await?;
    println!("oyna TTL (1..=10): {}", (1..=10).contains(&ttl));
    Ok(())
}
```

```text
--- cache-aside
01A123BC -> Toshkent (http)
01A123BC -> Toshkent (cache)
TTL 60 dan oshmaydi: true
--- retry
  urinish 1 muvaffaqiyatsiz: HTTP status server error (503 Service Unavailable) for url (http://127.0.0.1:3084/geo/flaky)
  urinish 2 muvaffaqiyatsiz: HTTP status server error (503 Service Unavailable) for url (http://127.0.0.1:3084/geo/flaky)
flaky -> Toshkent (http), tashqi servis chaqiruvlari: 3
--- timeout
is_timeout=true is_connect=false
--- rate limit (3 ta ruxsat)
so'rov 1: o'tdi
so'rov 2: o'tdi
so'rov 3: o'tdi
so'rov 4: 429
so'rov 5: 429
oyna TTL (1..=10): true
```

Chiqishni o'qiymiz.

- **cache-aside**: birinchi chaqiruv `http`, ikkinchisi `cache`dan. TTL 0 dan katta va 60 dan oshmaydi (aniq soniya ishga tushish vaqtiga bog'liq bo'lgani uchun faqat chegaralar tekshirildi).
- **retry**: ikki urinish `503` bilan yiqildi, uchinchisi o'tdi. Tashqi servis jami 3 marta chaqirildi. Backoff `50 * urinish` ms: har urinishda biroz uzayadi. Haqiqiy tizimda tasodifiy tebranish (jitter) qo'shiladi, aks holda ko'p mijoz bir vaqtda qayta urinadi (bu darsda tekshirilmagan). Urinishlar soni cheklangan: cheksiz retry yiqilgan servisni yanada ezadi.
- **timeout**: `/slow` 2 soniya kutadi, Client esa 500 ms da to'xtadi; `is_timeout()` `true`, `is_connect()` `false`: shu belgilar bo'yicha xato turi ajratiladi.
- **rate limit**: ruxsat 3 ta, 4- va 5-so'rov `429`. Oyna TTL'i 1..=10 oralig'ida.

`is_transient` funksiyasi qaysi xato qayta urinishga loyiqligini hal qiladi: `4xx` (masalan, `404`) qayta urinish bilan tuzalmaydi, `5xx` va timeout esa tuzalishi mumkin.

## Misol: bitta servis

Hammasini axum servisiga yig'amiz (78-79-darslardagi `AppState` g'oyasi). `Config` env'dan o'qiladi (`HTTP_PORT`, `REDIS_URL`, `UPSTREAM_URL`, `REQUEST_TIMEOUT_MS`), `reqwest::Client` shu timeout bilan quriladi, Redis esa **ixtiyoriy**: ulanish bo'lmasa `None` va servis keshsiz ishlaydi. Tashqi servis xatolari `AppError` ga aylanadi (77-dars): timeout `504`, boshqasi `502`; tashqi servisning xato matni mijozga chiqmaydi, faqat serverda logga yoziladi. Kod lokal ishga tushirilgan va `curl` bilan tekshirilgan:

```rust
use axum::{
    Json, Router,
    extract::{Path, State},
    http::StatusCode,
    response::{IntoResponse, Response},
    routing::get,
};
use redis::AsyncCommands;
use redis::aio::ConnectionManager;
use serde::{Deserialize, Serialize};
use serde_json::json;
use std::{env, sync::Arc, time::Duration};

#[derive(Debug)]
struct Config {
    http_port: u16,
    redis_url: String,
    upstream_url: String,
    request_timeout_ms: u64,
}

impl Config {
    fn from_env() -> Result<Config, String> {
        let var = |k: &str, d: &str| env::var(k).unwrap_or_else(|_| d.to_string());
        Ok(Config {
            http_port: var("HTTP_PORT", "3085")
                .parse()
                .map_err(|e| format!("HTTP_PORT: {e}"))?,
            redis_url: var("REDIS_URL", "redis://127.0.0.1/"),
            upstream_url: var("UPSTREAM_URL", "http://127.0.0.1:3084"),
            request_timeout_ms: var("REQUEST_TIMEOUT_MS", "500")
                .parse()
                .map_err(|e| format!("REQUEST_TIMEOUT_MS: {e}"))?,
        })
    }
}

#[derive(Clone)]
struct AppState {
    http: reqwest::Client,
    redis: Option<ConnectionManager>, // kesh ixtiyoriy: yo'q bo'lsa ham servis ishlaydi
    cfg: Arc<Config>,
}

#[derive(Serialize, Deserialize)]
struct Geo {
    plate: String,
    city: String,
}

enum AppError {
    UpstreamTimeout,
    Upstream(String),
}

impl IntoResponse for AppError {
    fn into_response(self) -> Response {
        if let AppError::Upstream(m) = &self {
            println!("  upstream xato: {m}");
        }
        let (status, code) = match &self {
            AppError::UpstreamTimeout => (StatusCode::GATEWAY_TIMEOUT, "upstream_timeout"),
            AppError::Upstream(_) => (StatusCode::BAD_GATEWAY, "upstream_error"),
        };
        // Tashqi servis xato matni mijozga chiqmaydi, faqat kod.
        (status, Json(json!({ "error": { "code": code } }))).into_response()
    }
}

impl From<reqwest::Error> for AppError {
    fn from(e: reqwest::Error) -> Self {
        if e.is_timeout() {
            AppError::UpstreamTimeout
        } else {
            AppError::Upstream(e.to_string())
        }
    }
}

async fn geo(State(st): State<AppState>, Path(plate): Path<String>) -> Result<Json<Geo>, AppError> {
    let key = format!("r082s:geo:{plate}");
    if let Some(mut r) = st.redis.clone() {
        match r.get::<_, Option<String>>(&key).await {
            Ok(Some(s)) => {
                if let Ok(g) = serde_json::from_str::<Geo>(&s) {
                    println!("  kesh: hit");
                    return Ok(Json(g));
                }
            }
            Ok(None) => println!("  kesh: miss"),
            Err(e) => println!("  kesh o'qilmadi, davom etamiz: {e}"),
        }
    }
    let url = format!("{}/geo/{plate}", st.cfg.upstream_url);
    let g: Geo = st
        .http
        .get(url)
        .send()
        .await?
        .error_for_status()?
        .json()
        .await?;
    if let Some(mut r) = st.redis.clone() {
        let body = serde_json::to_string(&g).unwrap();
        if let Err(e) = r.set_ex::<_, _, ()>(&key, body, 60).await {
            println!("  kesh yozilmadi: {e}");
        }
    }
    Ok(Json(g))
}

async fn health() -> &'static str {
    "ok"
}

// Tashqi servis (mock): "kech" raqamda 2 soniya kutadi.
async fn mock_geo(Path(plate): Path<String>) -> Json<serde_json::Value> {
    if plate == "kech" {
        tokio::time::sleep(Duration::from_secs(2)).await;
    }
    Json(json!({ "plate": plate, "city": "Samarqand" }))
}

#[tokio::main]
async fn main() {
    let cfg = Arc::new(Config::from_env().unwrap_or_else(|e| {
        eprintln!("konfiguratsiya xatosi: {e}");
        std::process::exit(1);
    }));
    println!("config: {cfg:?}");

    let mock = Router::new().route("/geo/{plate}", get(mock_geo));
    let ml = tokio::net::TcpListener::bind("127.0.0.1:3084")
        .await
        .unwrap();
    tokio::spawn(async move { axum::serve(ml, mock).await.unwrap() });

    let redis = match redis::Client::open(cfg.redis_url.as_str()) {
        Ok(c) => match ConnectionManager::new(c).await {
            Ok(m) => Some(m),
            Err(e) => {
                println!("redis yo'q, keshsiz ishlaymiz: {e}");
                None
            }
        },
        Err(e) => {
            println!("redis URL noto'g'ri: {e}");
            None
        }
    };

    let http = reqwest::Client::builder()
        .connect_timeout(Duration::from_millis(300))
        .timeout(Duration::from_millis(cfg.request_timeout_ms))
        .build()
        .unwrap();
    let port = cfg.http_port;
    let state = AppState { http, redis, cfg };
    let app = Router::new()
        .route("/health", get(health))
        .route("/geo/{plate}", get(geo))
        .with_state(state);
    let listener = tokio::net::TcpListener::bind(("127.0.0.1", port))
        .await
        .unwrap();
    axum::serve(listener, app).await.unwrap();
}
```

Bo'sh keshda uchta so'rov (`/geo/kech` mock'da 2 soniya kutadi, timeout esa 500 ms):

```text
$ curl localhost:3085/geo/01A123BC
HTTP/1.1 200 OK
content-type: application/json
content-length: 39

{"plate":"01A123BC","city":"Samarqand"}

$ curl localhost:3085/geo/01A123BC
HTTP/1.1 200 OK
content-type: application/json
content-length: 39

{"plate":"01A123BC","city":"Samarqand"}

$ curl localhost:3085/geo/kech
HTTP/1.1 504 Gateway Timeout
content-type: application/json
content-length: 37

{"error":{"code":"upstream_timeout"}}
```

Servis logi (ishga tushishdagi `config:` qatori olib tashlangan):

```text
  kesh: miss
  kesh: hit
  kesh: miss
```

Birinchi so'rov `miss` bo'ldi va tashqi servisga bordi, ikkinchisi `hit`. Uchinchi so'rovda tashqi servis kech javob berdi va mijoz `504 upstream_timeout` oldi. Endi Redis manzilini ataylab noto'g'ri berib (`REDIS_URL=redis://127.0.0.1:1/`) xuddi shu uchta so'rovni yubordik. Server logida:

```text
config: Config { http_port: 3085, redis_url: "redis://127.0.0.1:1/", upstream_url: "http://127.0.0.1:3084", request_timeout_ms: 500 }
redis yo'q, keshsiz ishlaymiz: Connection refused (os error 111)
```

Servis ishga tushdi, o'sha javoblarni berdi (ikkala `200` va `504`), faqat keshsiz. Yopiq portda `ConnectionManager::new` ichki qayta urinishlar tufayli taxminan 10 soniyadan keyin xato qaytardi (redis 1.8.4, lokal o'lchov), ya'ni servis shuncha kechikib ishga tushadi; kutishni qisqartirish uchun `ConnectionManagerConfig` da `set_number_of_retries` va `set_connection_timeout` bor (bu darsda sinalmagan). Bu holatni biz ishga tushishda sinadik: Redis ish paytida uzilganda `ConnectionManager` xatoni qaytaradi (handler'dagi `Err(e)` shoxi uni log qilib davom etadi), lekin bu yo'l bu darsda alohida sinalmagan.

Konfiguratsiya xatosida servis ishga tushmaydi: `HTTP_PORT=abc` bilan natija `konfiguratsiya xatosi: HTTP_PORT: invalid digit found in string` va chiqish kodi `1`.

## Qachon qo'llamaslik kerak

- **Hamma narsani keshlash.** Kesh eskirgan ma'lumot beradi va invalidatsiya qiyin. Avval so'rovni tezlashtiring (indeks, 79-dars), faqat keyin keshlang. Tez-tez o'zgaradigan yoki foydalanuvchiga xos ma'lumotni (ruxsatlar bilan bog'liq) keshlashdan oldin kalit va TTL'ni o'ylab ko'ring.
- **Redis'ni asosiy ma'lumot ombori sifatida.** Persistence sozlanmasa, qayta ishga tushganda ma'lumot yo'qoladi. Buyurtma va foydalanuvchi PostgreSQL'da, Redis keshi va hisoblagichlar uchun.
- **Cheksiz yoki tez qayta urinish.** Yiqilgan servisga bir vaqtda minglab qayta urinish uni qayta tiklanishga qo'ymaydi. Cheklangan urinish, backoff va (kerak bo'lsa) circuit breaker.
- **Idempotent bo'lmagan so'rovni retry qilish.** To'lov yoki buyurtma yaratish `POST` ini timeout'dan keyin qayta yuborish takrorlanishga olib keladi, chunki birinchisi aslida bajarilgan bo'lishi mumkin. Idempotentlik kaliti yoki so'rovni umuman qayta urinmaslik.
- **Maxfiy qiymatni xato xabariga qo'shish.** Config xatosi qiymatni ko'rsatishi qulay (`REQUEST_TIMEOUT_MS="tez"`), lekin parol va token uchun bunday qilmang.
- **Konfiguratsiyani har so'rovda o'qish.** `std::env::var` ni handler ichida chaqirish va qayta parse qilish ortiqcha va har joyda tekshiruvni takrorlashga olib keladi. Bir marta yuklab, `Arc<Config>` bilan ulashing.
- **Rate limit'ni faqat aplikatsiyada.** Fixed window chegarasida ikki oyna ulashgan joyda chegaradan ikki barobar so'rov o'tishi mumkin. Jiddiy himoya uchun odatda reverse proxy yoki API gateway darajasida ham cheklanadi.

## Boshqa tillar bilan: Node.js va Go

Node.js'da `process.env.PORT` doim satr yoki `undefined`; `Number(process.env.PORT)` esa `NaN` beradi va xato kech chiqadi. Zod kabi kutubxonalar bilan env'ni ishga tushishda tekshirish keng tarqalgan: g'oya bir xil, Rust'da u tip tizimining tabiiy davomi. `axios` va `fetch`'da standart timeout yo'q (axios'da `timeout: 0`, fetch'da `AbortController` kerak), xuddi reqwest kabi; `axios` `4xx/5xx` da standartda xato tashlaydi, reqwest esa yo'q va `error_for_status()` ni so'raydi.

Go'da `http.Client{}` ning ham standart timeout'i yo'q (nol qiymat "cheksiz" degani), shuning uchun `&http.Client{Timeout: 5 * time.Second}` yoziladi: bitta xato manbai. `http.Get` `4xx/5xx` da xato qaytarmaydi, `resp.StatusCode` ni qo'lda tekshirasiz; reqwest'da shu tekshiruvga `error_for_status()` bor. `go-redis` ulanish pool'i ichida boshqaradi; redis-rs'da esa `ConnectionManager` bitta multiplekslangan ulanish bilan ishlaydi, ko'p ulanish pool kerak bo'lsa alohida kutubxonalar bor (bu darsda tekshirilmagan).

## Xulosa

- Konfiguratsiyani ishga tushishda bir marta tipli `Config`ga yuklang: xatolarni yig'ing, manbani funksiya sifatida bering (testlash oson), maxfiy qiymatni `Secret` bilan `Debug`dan yashiring.
- `reqwest::Client`ni bir marta yarating va qayta ishlating; standartda timeout yo'q, shuning uchun `timeout` va `connect_timeout`ni o'zingiz qo'ying. `error_for_status()` bo'lmasa `4xx/5xx` xato emas.
- Qayta urinish faqat vaqtincha xato (5xx, timeout, ulanish) va idempotent so'rovda; cheklangan sonda va backoff bilan.
- Redis'da cache-aside: TTL har doim bor, yozishda invalidatsiya; kesh ixtiyoriy komponent: u yiqilsa, asl manbadan davom eting.
- Rate limit hisoblagichida `INCR` va `EXPIRE NX` ni bitta `MULTI/EXEC` ichida (`pipe().atomic()`) yuboring, aks holda kalit TTL'siz qolishi mumkin.
- Tashqi servis xatolarini `AppError`ga aylantiring (timeout `504`, boshqasi `502`) va ularning matnini mijozga bermang.
