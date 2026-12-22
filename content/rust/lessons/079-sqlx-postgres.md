---
n: 79
slug: sqlx-postgres
title: "sqlx va PostgreSQL: pool, query va compile-time tekshiruv"
summary: "sqlx 0.9 bilan PostgreSQL: connection pool qanday ishlaydi, query, query_as va FromRow, bind parametrlar va SqlSafeStr orqali SQL injection'dan himoya, query! makrosining kompilyatsiya vaqtidagi tekshiruvi va offline rejim."
duration: 55
sources:
  - id: sqlx
    note: "README: Compile-time verification (query!, query_as!), offline rejim; sqlx-cli README: cargo sqlx prepare va SQLX_OFFLINE; CHANGELOG 0.9: SqlSafeStr"
  - id: sqlx-docs
    note: "PgPoolOptions (max_connections, acquire_timeout va default'lar), query, query_as, query_scalar, FromRow, Row va Error tipi"
  - id: pg-docs
    note: "SQL tillari: INSERT ... RETURNING, tip nomlari (BIGINT, REAL, TIMESTAMPTZ) va xato kodlari ilovasi (23505 unique_violation)"
quiz:
  - q: "`PgPoolOptions::new().max_connections(5)` bilan yaratilgan pool'da 5 ta ulanish band, oltinchi `pool.acquire()` (yoki `fetch_one(&pool)`) chaqirildi. Nima bo'ladi?"
    options:
      - "`acquire_timeout` gacha kutadi, keyin `PoolTimedOut` qaytadi"
      - "Pool to'lgani uchun `acquire()` panic qiladi va task to'xtaydi"
      - "Oltinchi ulanish darhol ochiladi: limit faqat tavsiya"
      - "Kutmasdan `Ok(None)` qaytadi, so'rov esa o'tkazib yuboriladi"
    answer: 0
    explain: "Pool ulanishlar sonini qat'iy cheklaydi. Band bo'lsa, chaqiruvchi task kutadi (async, thread bloklanmaydi) va muddat o'tsa `PoolTimedOut` oladi. Shu sababli handler ichida ulanishni uzoq ushlab turish butun servisni to'xtatishi mumkin."
  - q: "sqlx 0.9 da `let sql = format!(\"SELECT ... WHERE plate = '{plate}'\"); sqlx::query(&sql)` nega kompilyatsiya bo'lmaydi?"
    options:
      - "`query` faqat egalik qilinadigan `String` oladi, `&String` yaramaydi"
      - "`SqlSafeStr` talab qilinadi: dinamik satr SQL injection xavfi uchun rad etiladi"
      - "`format!` `async` funksiyada `Send` bo'lmagan qiymat yaratadi, shuning uchun rad etiladi"
      - "`plate` `'static` emas, `let plate: &'static str` deyilsa `&sql` ham qabul qilinadi"
    answer: 1
    explain: "0.9 da barcha `query*` funksiyalari `impl SqlSafeStr` oladi: u `&'static str` va `AssertSqlSafe(...)` uchun amalga oshirilgan. Dinamik satr uchun `AssertSqlSafe` o'rovi yoziladi: bu 'men tekshirdim' degan ochiq iqror va code review'da ko'rinadi. To'g'ri yo'l: o'zgarmas SQL va `.bind(plate)`."
  - q: "`sqlx::query!(\"SELECT count(*) AS n FROM readings\")` natijasida `rec.n` qanday tip va nega? Qanday qilib `i64` olish mumkin?"
    options:
      - "`i64`: `count` har doim son qaytargani uchun makros NULL emasligini o'zi biladi"
      - "`Option<i64>`: ifodada NULL yo'qligi noma'lum, `i64` uchun `AS \"n!\"`"
      - "`i32`: PostgreSQL `count` ni int4 qaytaradi, `i64` uchun SQL'da `::bigint` yoziladi"
      - "`String`: makros ifoda ustunlari tipini bilmaydi, `.parse::<i64>()` bilan o'giriladi"
    answer: 1
    explain: "Makros nullability'ni ustun manbaidan (jadval ustunining NOT NULL belgisi) aniqlaydi. PostgreSQL ifoda ustunlari uchun bunday ma'lumot bermaydi va konservativ `Option` tanlanadi. Siz bilgan holda `\"n!\"` (NULL emas) yoki `\"n?\"` (NULL bo'lishi mumkin) bilan override qilasiz."
  - q: "Jamoada ba'zi dasturchilarda lokal PostgreSQL yo'q, CI esa `cargo build` ni bazasiz ishga tushiradi. `query!` makrosi bilan qanday ishlash kerak?"
    options:
      - "`query!` dan voz kechish: u kompilyatsiyada tirik bazasiz umuman ishlamaydi"
      - "CI'da `SQLX_OFFLINE=true` kifoya: makros tiplarni o'zi taxmin qiladi"
      - "Makroslarni `#[cfg(test)]` ichiga olish, shunda `cargo build` ularni umuman kengaytirmaydi"
      - "`cargo sqlx prepare` bilan `.sqlx` metama'lumotini yaratib, uni repozitoriyga qo'shish"
    answer: 3
    explain: "Offline rejimda makro bazaga ulanmaydi: tayyor tavsiflarni `.sqlx` dan o'qiydi. `DATABASE_URL` mavjud bo'lsa, u `.sqlx` dan ustun turadi, uni majburan o'chirish uchun `SQLX_OFFLINE=true`. CI'da `cargo sqlx prepare --check` fayllar sxema yoki so'rovlardan orqada qolganini aniqlaydi."
  - q: "`#[derive(FromRow)] struct Device { id: i32, ... }` va jadvalda `id BIGINT`. `query_as::<_, Device>` bilan o'qilganda nima bo'ladi?"
    options:
      - "Kompilyatsiya xatosi: `FromRow` derive jadval sxemasini o'qib, `i32` va `BIGINT` ni solishtiradi"
      - "Qiymat `as i32` kabi jimgina qirqilib, katta `id` lar noto'g'ri songa aylanadi"
      - "Runtime'da `mismatched types` xatosi: Rust'dagi `i32` (INT4) bazadagi `INT8` bilan mos emas"
      - "`id` maydoni dekod bo'lmagani uchun `i32` default qiymati, ya'ni 0 bilan to'ldiriladi"
    answer: 2
    explain: "`query_as::<_, T>` (makrossiz) tipni faqat qatorni dekodlash paytida tekshiradi, shuning uchun nomuvofiqlik runtime'da `Err` bo'lib chiqadi. `query_as!` makrosi esa sxemani kompilyatsiya vaqtida bazadan so'raydi va nomuvofiqlikni kompilyatsiya xatosi qiladi."
  - q: "Servisning 8 ta nusxasi ishlaydi, har birida `max_connections(20)`. PostgreSQL'da `max_connections = 100` (default). Qanday muammo kutiladi?"
    options:
      - "Muammo yo'q: pool ulanishni kerak bo'lganda ochib, so'rov tugashi bilan darhol yopadi, 100 ta yetadi"
      - "160 ta ulanish kerak bo'lishi mumkin, server limiti 100: ortiqchasi `too many clients` oladi"
      - "sqlx barcha nusxalar o'rtasida limitni avtomatik bo'lishadi va har biriga 12 tadan ulanish beradi"
      - "Server limiti har bir mijoz jarayoni uchun alohida hisoblanadi, shuning uchun 20 < 100 bo'lsa yetadi"
    answer: 1
    explain: "Pool faqat o'z jarayoni ichida cheklaydi. Nusxalar yuklanganda 8 * 20 = 160 ta ulanish talab qilinadi va serverning `max_connections` limiti oshib ketadi. Pool hajmi jami limitdan (va boshqa mijozlar uchun zaxiradan) kichik tanlanadi yoki PgBouncer kabi pooler ishlatiladi."
task:
  title: "SQL injection'ni bind parametr bilan yoping"
  prompt: |
    Starter kodi `format!` bilan SQL yig'adi va `AssertSqlSafe` orqali sqlx'ni "tekshirdim" deb ishontiradi. Ikki xato bor: `yo'q` kabi apostrof bor kirish SQL sintaksis xatosini beradi, `x' OR '1'='1` esa hamma qurilmalarni qaytaradi (injection).

    `find_by_plate`ni o'zgarmas SQL va `.bind(plate)` bilan qayta yozing, natijani `query_as` va `#[derive(FromRow)]` struct bilan o'qing. `AssertSqlSafe` butunlay yo'qolsin. `main` o'zgarmasin.

    Jadval: `devices(id BIGSERIAL PRIMARY KEY, plate TEXT NOT NULL UNIQUE, model TEXT, active BOOLEAN NOT NULL DEFAULT true)`. Cargo.toml: `sqlx = { version = "0.9.1", features = ["postgres", "runtime-tokio"] }`, `tokio = { version = "1", features = ["full"] }`. `DATABASE_URL` muhit o'zgaruvchisi bazaga ishora qilsin.
  lang: rust
  starter: |
    use sqlx::{AssertSqlSafe, PgPool, Row, postgres::PgPoolOptions};

    async fn find_by_plate(pool: &PgPool, plate: &str) -> Result<Vec<String>, sqlx::Error> {
        let sql = format!("SELECT plate FROM devices WHERE plate = '{plate}'");
        let rows = sqlx::query(AssertSqlSafe(sql)).fetch_all(pool).await?;
        Ok(rows.iter().map(|r| r.get::<String, _>("plate")).collect())
    }

    #[tokio::main]
    async fn main() -> Result<(), sqlx::Error> {
        let url = std::env::var("DATABASE_URL").expect("DATABASE_URL kerak");
        let pool = PgPoolOptions::new()
            .max_connections(2)
            .connect(&url)
            .await?;

        sqlx::query(
            "INSERT INTO devices (plate) VALUES ('01A123BC'), ('01B777AA') ON CONFLICT DO NOTHING",
        )
        .execute(&pool)
        .await?;

        for input in ["01A123BC", "yo'q", "x' OR '1'='1"] {
            match find_by_plate(&pool, input).await {
                Ok(plates) => println!("{input:?} -> {plates:?}"),
                Err(e) => println!("{input:?} -> xato: {e}"),
            }
        }
        Ok(())
    }
  solution: |
    use sqlx::{FromRow, PgPool, postgres::PgPoolOptions};

    #[derive(Debug, FromRow)]
    struct Found {
        plate: String,
    }

    async fn find_by_plate(pool: &PgPool, plate: &str) -> Result<Vec<String>, sqlx::Error> {
        let rows = sqlx::query_as::<_, Found>("SELECT plate FROM devices WHERE plate = $1")
            .bind(plate)
            .fetch_all(pool)
            .await?;
        Ok(rows.into_iter().map(|f| f.plate).collect())
    }

    #[tokio::main]
    async fn main() -> Result<(), sqlx::Error> {
        let url = std::env::var("DATABASE_URL").expect("DATABASE_URL kerak");
        let pool = PgPoolOptions::new()
            .max_connections(2)
            .connect(&url)
            .await?;

        sqlx::query(
            "INSERT INTO devices (plate) VALUES ('01A123BC'), ('01B777AA') ON CONFLICT DO NOTHING",
        )
        .execute(&pool)
        .await?;

        for input in ["01A123BC", "yo'q", "x' OR '1'='1"] {
            match find_by_plate(&pool, input).await {
                Ok(plates) => println!("{input:?} -> {plates:?}"),
                Err(e) => println!("{input:?} -> xato: {e}"),
            }
        }
        Ok(())
    }
  solutionNotes: |
    - `$1` o'rniga qiymat SQL matniga yopishtirilmaydi: server so'rov tuzilmasini (parse) va parametrni (bind) alohida oladi, shuning uchun parametr hech qachon SQL sifatida talqin qilinmaydi.
    - `"yo'q"` endi xato emas, shunchaki bo'sh natija; `x' OR '1'='1` esa bu plate nomiga ega qurilma yo'q degan oddiy qidiruv.
    - So'rov matni `&'static str` literal bo'lgani uchun `SqlSafeStr` talabi bajariladi va `AssertSqlSafe` kerak emas. Kodda `AssertSqlSafe` ko'rinsa, review'da alohida savol bo'ladi.
    - `query_as::<_, Found>` ustun nomlarini struct maydonlariga moslaydi (`plate`). Tip nomuvofiqligi runtime'da `Err`. Makros (`query_as!`) tanlansa, xuddi shu tekshiruv kompilyatsiyada bo'lardi, lekin `DATABASE_URL` yoki `.sqlx` kerak bo'ladi.
    - Dinamik qism (masalan, ixtiyoriy filtrlar) kerak bo'lsa, `format!` emas, `sqlx::QueryBuilder` ishlatiladi: u qiymatlarni baribir bind qiladi.
  checklist:
    - "`\"01A123BC\"` uchun natija `[\"01A123BC\"]`"
    - "`\"yo'q\"` uchun xatosiz bo'sh ro'yxat"
    - "`\"x' OR '1'='1\"` uchun bo'sh ro'yxat (injection ishlamaydi)"
    - "So'rov matni o'zgarmas literal va `$1` ishlatadi, `format!` va `AssertSqlSafe` yo'q"
    - "Natija `#[derive(FromRow)]` struct orqali o'qiladi"
---

## Muammo

Backend servisning markazida ma'lumotlar bazasi turadi, shu yerda ko'p xato to'planadi. Birinchisi ulanishlar: har so'rovga yangi TCP ulanish ochish PostgreSQL'ni va servisni sekinlashtiradi, cheksiz ulanish esa serverni yiqitadi. Ikkinchisi tip nomuvofiqligi: ustun `BIGINT`, kodda `i32`, farq faqat ishlab turgan tizimda, ma'lum qatorda chiqadi. Uchinchisi SQL injection: foydalanuvchi kiritgan matnni so'rovga yopishtirish hamon eng ko'p uchraydigan zaiflik.

Node.js'da bu muammolarni `pg` (ichida `Pool`), Prisma yoki TypeORM kabi vositalar hal qiladi. Prisma sxemadan tipli klient generatsiya qiladi, lekin so'rovlar o'zining DSL'ida yoziladi. sqlx boshqa yo'lni tanlagan: SQL'ni o'zingiz yozasiz, makros esa uni **kompilyatsiya vaqtida haqiqiy bazaga** yuborib tekshiradi: ustun nomi, parametr soni, tiplar, NULL bo'lishi. Sxemaga nomuvofiq so'rov dasturga aylanmaydi. Bu dars sqlx 0.9.1 va PostgreSQL 16 bilan ishlaydi: pool, oddiy so'rovlar, makroslar va offline rejim. Kodning hammasi haqiqiy bazaga qarshi ishga tushirilgan; tranzaksiya va migratsiyalar keyingi darsda (80).

## Asosiy g'oya

### Jadvallar

Misollar uchun ikkita jadval (avtopark: qurilmalar va ularning o'qishlari). Ularni `psql` bilan bir marta yaratamiz; 80-darsda buni migratsiyaga ko'chiramiz:

```sql
CREATE TABLE devices (
    id     BIGSERIAL PRIMARY KEY,
    plate  TEXT NOT NULL UNIQUE,
    model  TEXT,
    active BOOLEAN NOT NULL DEFAULT true
);

CREATE TABLE readings (
    id          BIGSERIAL PRIMARY KEY,
    device_id   BIGINT NOT NULL REFERENCES devices (id),
    lat         DOUBLE PRECISION NOT NULL,
    lon         DOUBLE PRECISION NOT NULL,
    speed_kmh   REAL NOT NULL,
    fuel_pct    REAL,
    recorded_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX readings_device_time ON readings (device_id, recorded_at DESC);
```

`BIGSERIAL` Rust'da `i64`, `REAL` `f32`, `DOUBLE PRECISION` `f64`, `TEXT` `String`, `BOOLEAN` `bool`. `NOT NULL` bo'lmagan ustun `Option<T>`. `TIMESTAMPTZ`, `UUID`, `NUMERIC`, `JSONB` uchun esa sqlx'ning alohida feature'lari kerak (`time` yoki `chrono`, `uuid`, `rust_decimal` yoki `bigdecimal`, `json`); bu darsda faqat asosiy tiplar (`postgres`, `runtime-tokio`, `macros`, `migrate` feature'lari) ishlatiladi, `recorded_at` ustuni bazada qoladi va Rust tomonida o'qilmaydi.

### Pool

`PgPool` - ulanishlar to'plami (connection pool). Uni bir marta yaratib, `Clone` qilib (ichida `Arc`) task'lar orasida ulashasiz; har so'rov `&PgPool` ni executor sifatida oladi va pool bo'sh ulanishni o'zi beradi. `PgPoolOptions` default'lari (sqlx 0.9.1 manbasidan): `max_connections` 10, `min_connections` 0, `acquire_timeout` 30 soniya, `idle_timeout` 10 daqiqa, `max_lifetime` 30 daqiqa; ulanish berishdan oldin tirikligi tekshiriladi (`test_before_acquire`). Manba kodidagi izoh ham production uchun limitni oshirishni maslahat beradi.

Pool mexanizmini Playground'da ishlaydigan std modelida ko'ramiz: bo'sh ulanishlar ro'yxati, ochilgan ulanishlar soni va `Drop` da ulanishni qaytaradigan guard. Haqiqiy pool'dagi kutish (`acquire_timeout`) bu yerda darhol xato bilan almashtirilgan:

```rust run
use std::ops::{Deref, DerefMut};
use std::sync::{Arc, Mutex};

#[derive(Debug)]
struct Conn {
    id: u32,
    queries: u32,
}

impl Conn {
    fn query(&mut self, sql: &str) -> String {
        self.queries += 1;
        format!("conn#{} ({}-so'rov): {sql}", self.id, self.queries)
    }
}

#[derive(Debug, PartialEq)]
enum PoolError {
    PoolTimedOut,
}

struct State {
    idle: Vec<Conn>,
    open: u32,
    next_id: u32,
}

#[derive(Clone)]
struct Pool {
    max: u32,
    state: Arc<Mutex<State>>,
}

// Guard: Drop da ulanish pool'ga qaytadi.
struct PoolConn {
    conn: Option<Conn>,
    pool: Pool,
}

impl Pool {
    fn new(max: u32) -> Pool {
        let state = State {
            idle: Vec::new(),
            open: 0,
            next_id: 1,
        };
        Pool {
            max,
            state: Arc::new(Mutex::new(state)),
        }
    }

    fn acquire(&self) -> Result<PoolConn, PoolError> {
        let mut st = self.state.lock().unwrap();
        let conn = if let Some(c) = st.idle.pop() {
            c // bo'sh ulanishni qayta ishlatamiz
        } else if st.open < self.max {
            st.open += 1; // yangi ulanish ochamiz (haqiqiy pool'da TCP + autentifikatsiya)
            let id = st.next_id;
            st.next_id += 1;
            Conn { id, queries: 0 }
        } else {
            // sqlx'da bu yerda acquire_timeout gacha kutiladi, keyin PoolTimedOut
            return Err(PoolError::PoolTimedOut);
        };
        Ok(PoolConn {
            conn: Some(conn),
            pool: self.clone(),
        })
    }

    fn size(&self) -> u32 {
        self.state.lock().unwrap().open
    }

    fn num_idle(&self) -> usize {
        self.state.lock().unwrap().idle.len()
    }
}

impl Deref for PoolConn {
    type Target = Conn;
    fn deref(&self) -> &Conn {
        self.conn.as_ref().unwrap()
    }
}

impl DerefMut for PoolConn {
    fn deref_mut(&mut self) -> &mut Conn {
        self.conn.as_mut().unwrap()
    }
}

impl Drop for PoolConn {
    fn drop(&mut self) {
        if let Some(conn) = self.conn.take() {
            self.pool.state.lock().unwrap().idle.push(conn);
        }
    }
}

fn main() {
    let pool = Pool::new(2);

    // 1. Ketma-ket so'rovlar bitta ulanishni qayta ishlatadi.
    for i in 1..=2 {
        let mut c = pool.acquire().unwrap();
        println!("{}", c.query(&format!("SELECT {i}")));
    } // c shu yerda drop bo'ladi va pool'ga qaytadi
    println!("size={} idle={}", pool.size(), pool.num_idle());

    // 2. Ikkala ulanish band bo'lsa, uchinchisi olinmaydi.
    let mut a = pool.acquire().unwrap();
    let mut b = pool.acquire().unwrap();
    println!("{}", a.query("SELECT 'a'"));
    println!("{}", b.query("SELECT 'b'"));
    println!("uchinchi: {:?}", pool.acquire().err());
    println!("size={} idle={}", pool.size(), pool.num_idle());

    // 3. Bittasini qaytarsak, kutayotgan so'rov o'tadi.
    drop(a);
    let mut c = pool.acquire().unwrap();
    println!("{}", c.query("SELECT 'c'"));
    println!("size={} idle={}", pool.size(), pool.num_idle());
}
```

```text
conn#1 (1-so'rov): SELECT 1
conn#1 (2-so'rov): SELECT 2
size=1 idle=1
conn#1 (3-so'rov): SELECT 'a'
conn#2 (1-so'rov): SELECT 'b'
uchinchi: Some(PoolTimedOut)
size=2 idle=0
conn#1 (4-so'rov): SELECT 'c'
size=2 idle=0
```

Chiqishdan: ikki ketma-ket so'rov bitta `conn#1` ni qayta ishlatdi (ikkinchi ulanish ochilmadi); ikkala ulanish band bo'lganda uchinchi so'rov `PoolTimedOut` oldi; `drop(a)` ulanishni qaytargach, `c` shu `conn#1` ni oldi, ya'ni ulanish hech qachon yopilmadi. Ikkita xulosa: guard `Drop` bilan qaytgani uchun ulanishni "qaytarish" kodini yozmaysiz (RAII, 10-dars), va guard uzoq yashasa, ulanish band qoladi. Handler'da `let conn = pool.acquire().await?` qilib, so'ng boshqa tashqi servisni kutsangiz, siz ulanishni behuda ushlab turibsiz.

### So'rovlar: query, query_as, bind

Makrossiz funksiyalar (`sqlx::query`, `query_as`, `query_scalar`) SQL'ni runtime'da oladi. Parametrlar `$1`, `$2` bilan belgilanadi va `.bind(qiymat)` bilan beriladi. Natija usullari: `fetch_one` (aniq bitta qator, bo'lmasa `RowNotFound`), `fetch_optional` (`Option`), `fetch_all` (`Vec`), `fetch` (oqim, qatorlar kelishi bilan), `execute` (o'zgartiruvchi so'rovlar, natijada ta'sirlangan qatorlar soni). `query_as::<_, T>` natijani `FromRow` derive qilingan struct'ga o'giradi, ustun nomi maydon nomi bilan mos tushadi.

**Bind parametrlar SQL injection'dan himoya qiladi:** server so'rov matnini va qiymatlarni alohida oladi, qiymat hech qachon SQL sifatida talqin qilinmaydi. sqlx 0.9 bu qoidani tip tizimiga kiritdi: barcha `query*` funksiyalari `impl SqlSafeStr` oladi va u faqat `&'static str` va `AssertSqlSafe(...)` uchun amalga oshirilgan. Dinamik qurilgan satrni berishga urinsangiz:

```rust
use sqlx::PgPool;

async fn find(pool: &PgPool, plate: &str) -> Result<Vec<sqlx::postgres::PgRow>, sqlx::Error> {
    let sql = format!("SELECT plate FROM devices WHERE plate = '{plate}'");
    sqlx::query(&sql).fetch_all(pool).await
}
```

bu kod kompilyatsiya bo'lmaydi:

```text
error[E0277]: dynamic SQL strings should be audited for possible injections
   --> src/bin/e79d.rs:5:17
    |
  5 |     sqlx::query(&sql).fetch_all(pool).await
    |     ----------- ^^^^ dynamic SQL string
    |     |
    |     required by a bound introduced by this call
    |
    = help: the trait `SqlSafeStr` is not implemented for `&std::string::String`
    = note: prefer literal SQL strings with bind parameters or `QueryBuilder` to add dynamic data to a query.
            To bypass this error, manually audit for potential injection vulnerabilities and wrap with `AssertSqlSafe()`.
            For details, see the docs for `SqlSafeStr`.
    = note: this trait is only implemented for `&'static str`, not all `&str` like the compiler error may suggest
```

Xabarning oxirgi `note` qatori ogohlantiradi: trait faqat `&'static str` uchun amalga oshirilgan, shuning uchun kompilyator ba'zan taklif qiladigan `&*sql` kabi "tuzatishlar" xatoni yo'qotmaydi. To'g'ri yechim literal SQL va `.bind(plate)`. `AssertSqlSafe` esa yo'l qo'yilgan istisno: u kodda ko'rinadi va review'da savol uyg'otadi. Topshiriqning starter kodi aynan shu yo'ldan zaif.

## Chuqurroq: compile-time makroslar

### query! nima qiladi

`sqlx::query!("SELECT ...", args)` kompilyatsiya paytida `DATABASE_URL` bazasiga ulanadi, so'rovni tayyorlashni (`PREPARE`) so'raydi va PostgreSQL'dan **parametrlar tiplarini**, **natija ustunlarining nomi va tiplarini** hamda ustun NULL bo'lishi mumkinligini oladi. So'ng shunga mos Rust kodi generatsiya qiladi: argumentlar tipi tekshiriladi, natija anonim struct bo'ladi. Natijalar:

- Ustun nomi xato bo'lsa, kompilyatsiya to'xtaydi. `SELECT plat FROM devices` yozilganda:

```text
error: error returned from database: column "plat" does not exist at line 3729
 --> src/bin/e79a.rs:4:15
  |
4 |     let rec = sqlx::query!("SELECT plat FROM devices WHERE id = $1", id)
  |               ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
```

- Parametr tipi mos bo'lmasa, oddiy `E0308`. `id` ustuni `BIGINT` bo'lgani uchun `&str` uzatilganda:

```text
error[E0308]: mismatched types
 --> src/bin/e79b.rs:4:71
  |
4 |     let rec = sqlx::query!("SELECT plate FROM devices WHERE id = $1", id)
  |                                                                       ^^
  |                                                                       |
  |                                                                       expected `i64`, found `&str`
```

Ya'ni ma'lumotlar bazasi sxemasi kompilyator uchun tip ma'lumotiga aylandi. Prisma'da shu ish `prisma generate` qadamida bo'ladi; sqlx'da har kompilyatsiyada, haqiqiy sxema bilan. `query_as!(Struct, "...")` shu natijani nomlangan struct'ga yozadi (`FromRow` shart emas), `query_scalar!` esa bitta ustun uchun.

### Nullability va override'lar

Makro ustun manbasi jadval ustuni bo'lsa, uning `NOT NULL` belgisiga qaraydi: `plate TEXT NOT NULL` `String`, `model TEXT` `Option<String>`. Ifodalar (`count(*)`, `avg(...)`) uchun bunday ma'lumot yo'q, shuning uchun makro `Option` tanlaydi. Bilsangiz, ustun nomiga belgi qo'yasiz: `AS "n!"` (NULL bo'lmaydi), `AS "n?"` (NULL bo'lishi mumkin) yoki `AS "col: Tip"` (tipni majburlash). Parametr nullability'si esa tekshirilmaydi: makro bind parametr NULL bo'lishi mumkinligini kompilyatsiyada bilmaydi (0.9.1 hujjatida shunday yozilgan).

### Offline rejim

Hamma dasturchi va CI'da kompilyatsiya paytida baza ishlab turishi noqulay. Yechim: `cargo sqlx prepare` (sqlx-cli) hamma `query!` so'rovlarining tavsifini `.sqlx` papkasiga yozadi. Uni git'ga qo'shasiz, shundan keyin `DATABASE_URL` bo'lmasa makro bazaga ulanmay shu fayllarni o'qiydi. `DATABASE_URL` mavjud bo'lsa u `.sqlx` dan ustun, uni majburan o'chirish uchun `SQLX_OFFLINE=true`. CI'da `cargo sqlx prepare --check` fayllar sxema yoki so'rovlar bilan mos kelmay qolganini topadi. Bu hujjatdagi (sqlx-cli README) ish tartibi; bu darsda `sqlx-cli` ishlatilmadi, o'rniga `SQLX_OFFLINE_DIR` bilan `.sqlx` papkasi to'ldirildi va uning ishlashi `DATABASE_URL`siz kompilyatsiya qilib sinaldi.

Ikki cheklov. Birinchisi, makro bilan kompilyatsiya sekinroq (har so'rov uchun baza chaqiruvi yoki fayl o'qish), shuning uchun README `[profile.dev.package.sqlx-macros] opt-level = 3` ni tavsiya qiladi. Ikkinchisi, kompilyatsiyadagi baza sxemasi production sxemasidan farq qilsa, tekshiruv yolg'on tinchlik beradi: migratsiyalar (80-dars) bilan sxemani yagona manbadan boshqaring.

## Misol: qurilmalar va o'qishlar

Quyidagi dastur makrolar va makrossiz funksiyalarni aralashtiradi: `query!` (INSERT ... RETURNING, agregat), `query_as` + `FromRow`, `fetch` oqimi, hamda uchta xato holatini ko'rsatadi (`RowNotFound`, unique constraint, tip nomuvofiqligi) va pool orqali parallel so'rovlarni. Kod PostgreSQL 16 bilan lokal ishga tushirilgan (`DATABASE_URL` r079 bazasiga):

```rust
use futures::TryStreamExt;
use sqlx::{FromRow, PgPool, Row, postgres::PgPoolOptions};
use std::time::Duration;

#[derive(Debug, FromRow)]
struct Device {
    id: i64,
    plate: String,
    model: Option<String>,
    active: bool,
}

// Noto'g'ri tip: id ustuni BIGINT, bu yerda i32.
#[derive(Debug, FromRow)]
#[allow(dead_code)]
struct DeviceNarrow {
    id: i32,
    plate: String,
}

async fn add_device(pool: &PgPool, plate: &str, model: Option<&str>) -> Result<i64, sqlx::Error> {
    let rec = sqlx::query!(
        "INSERT INTO devices (plate, model) VALUES ($1, $2) RETURNING id",
        plate,
        model
    )
    .fetch_one(pool)
    .await?;
    Ok(rec.id)
}

async fn add_reading(
    pool: &PgPool,
    device_id: i64,
    (lat, lon): (f64, f64),
    speed_kmh: f32,
    fuel_pct: Option<f32>,
) -> Result<(), sqlx::Error> {
    sqlx::query!(
        "INSERT INTO readings (device_id, lat, lon, speed_kmh, fuel_pct)
         VALUES ($1, $2, $3, $4, $5)",
        device_id,
        lat,
        lon,
        speed_kmh,
        fuel_pct
    )
    .execute(pool)
    .await?;
    Ok(())
}

async fn find_by_plate(pool: &PgPool, plate: &str) -> Result<Option<Device>, sqlx::Error> {
    sqlx::query_as::<_, Device>("SELECT id, plate, model, active FROM devices WHERE plate = $1")
        .bind(plate)
        .fetch_optional(pool)
        .await
}

#[tokio::main]
async fn main() -> Result<(), sqlx::Error> {
    let url = std::env::var("DATABASE_URL").expect("DATABASE_URL kerak");
    let pool = PgPoolOptions::new()
        .max_connections(5)
        .acquire_timeout(Duration::from_secs(3))
        .connect(&url)
        .await?;
    println!("pool: size={} idle={}", pool.size(), pool.num_idle());

    sqlx::query("TRUNCATE readings, devices RESTART IDENTITY CASCADE")
        .execute(&pool)
        .await?;

    let a = add_device(&pool, "01A123BC", Some("Isuzu NPR")).await?;
    let b = add_device(&pool, "01B777AA", None).await?;
    println!("qurilmalar: {a}, {b}");

    add_reading(&pool, a, (41.30, 69.24), 62.5, Some(71.0)).await?;
    add_reading(&pool, a, (41.31, 69.25), 58.0, None).await?;
    add_reading(&pool, b, (39.65, 66.96), 0.0, Some(12.5)).await?;

    // query_as + FromRow: Option<T> NULL ustun uchun
    for plate in ["01B777AA", "99X000XX"] {
        match find_by_plate(&pool, plate).await? {
            Some(d) => println!(
                "topildi: #{} {} model={:?} active={}",
                d.id, d.plate, d.model, d.active
            ),
            None => println!("{plate}: topilmadi"),
        }
    }

    // query! natijasi: nomsiz struct, NULL bo'lishi mumkin ustun Option bo'ladi
    let rows = sqlx::query!(
        r#"SELECT device_id,
                  count(*) AS "n!",
                  avg(speed_kmh) AS avg_speed,
                  max(fuel_pct) AS max_fuel
           FROM readings
           GROUP BY device_id
           ORDER BY device_id"#
    )
    .fetch_all(&pool)
    .await?;
    for r in &rows {
        println!(
            "qurilma {}: n={} avg_speed={:?} max_fuel={:?}",
            r.device_id, r.n, r.avg_speed, r.max_fuel
        );
    }

    // fetch(): qatorlarni oqim sifatida o'qish
    let mut stream =
        sqlx::query("SELECT lat, speed_kmh FROM readings WHERE device_id = $1 ORDER BY id")
            .bind(a)
            .fetch(&pool);
    while let Some(row) = stream.try_next().await? {
        let lat: f64 = row.get("lat");
        let speed: f32 = row.try_get("speed_kmh")?;
        println!("oqim: lat={lat} speed={speed}");
    }

    // Xatolar
    let err = sqlx::query("SELECT id FROM devices WHERE plate = $1")
        .bind("yo'q")
        .fetch_one(&pool)
        .await
        .unwrap_err();
    println!("fetch_one: {err}");

    let err = add_device(&pool, "01A123BC", None).await.unwrap_err();
    println!("takror: {err}");

    let err = sqlx::query_as::<_, DeviceNarrow>("SELECT id, plate FROM devices")
        .fetch_all(&pool)
        .await
        .unwrap_err();
    println!("tip: {err}");

    // Pool: bir vaqtda uchta so'rov
    let started = std::time::Instant::now();
    let mut handles = Vec::new();
    for i in 0..3 {
        let pool = pool.clone();
        handles.push(tokio::spawn(async move {
            sqlx::query_scalar::<_, i32>("SELECT $1::int4 FROM pg_sleep(0.2)")
                .bind(i)
                .fetch_one(&pool)
                .await
        }));
    }
    for h in handles {
        let r = h.await.unwrap();
        println!("parallel: {:?}", r.map_err(|e| e.to_string()));
    }
    println!(
        "uch so'rov ketma-ket emas, bir vaqtda: {}",
        started.elapsed() < Duration::from_millis(550)
    );
    println!("pool.size() <= 5: {}", pool.size() <= 5);
    Ok(())
}
```

```text
pool: size=1 idle=1
qurilmalar: 1, 2
topildi: #2 01B777AA model=None active=true
99X000XX: topilmadi
qurilma 1: n=2 avg_speed=Some(60.25) max_fuel=Some(71.0)
qurilma 2: n=1 avg_speed=Some(0.0) max_fuel=Some(12.5)
oqim: lat=41.3 speed=62.5
oqim: lat=41.31 speed=58
fetch_one: no rows returned by a query that expected to return at least one row
takror: error returned from database: duplicate key value violates unique constraint "devices_plate_key" at line 666
tip: error occurred while decoding column "id": mismatched types; Rust type `i32` (as SQL type `INT4`) is not compatible with SQL type `INT8`
parallel: Ok(0)
parallel: Ok(1)
parallel: Ok(2)
uch so'rov ketma-ket emas, bir vaqtda: true
pool.size() <= 5: true
```

Natijani o'qing:

- `pool: size=1 idle=1`: `connect()` birinchi ulanishni darhol ochadi; qolganlari talab bilan ochiladi.
- `find_by_plate` `fetch_optional` bilan `Option<Device>` qaytardi: topilmagan plate xato emas, `None`. `model` ustuni NULL bo'lgani uchun `model=None`.
- Agregat so'rovda `count(*)` uchun `"n!"` yozilgani sababli `r.n` oddiy `i64`, `avg_speed` va `max_fuel` esa `Option` bo'lib qoldi (`avg` `NULL` qaytarishi mumkin). PostgreSQL `avg(real)` ni `double precision` qaytaradi (psql'da `pg_typeof` bilan tekshirildi), shuning uchun `avg_speed` `Option<f64>`, `max_fuel` esa `REAL` bo'lib qolgani uchun `Option<f32>`.
- `fetch_one` hech narsa topmaganda `RowNotFound`: "no rows returned by a query that expected to return at least one row".
- Takror plate `unique constraint "devices_plate_key"` xatosini berdi. `at line 666` PostgreSQL manba kodidagi qator raqami (server xato javobidagi maydon), ma'lumotga aloqasi yo'q. Bu xatoni kod orqali tanib olish (`23505`) va 409 ga aylantirish keyingi darsda.
- `DeviceNarrow` (`id: i32`, ustun `BIGINT`) `FromRow` bilan runtime'da `mismatched types` xatosi berdi. Xuddi shu xato `query_as!` bilan kompilyatsiyada chiqardi.
- Uchta parallel so'rov (har biri 0,2 soniya `pg_sleep`) ketma-ket 0,6 soniya emas, bir vaqtda bajarildi. `pool.size()` esa hech qachon `max_connections(5)` dan oshmadi. Aniq `size` va `idle` ni chop etmadik: ulanishlar fonda yopilib-ochilib turadi va ularning lahzalik qiymati har yurishda farq qilishi mumkin.

`futures::TryStreamExt::try_next` `fetch` oqimidan qator oladi. Katta natijani (masalan, yuz ming o'qish) `fetch_all` bilan xotiraga to'liq yuklash o'rniga, oqim bilan qayta ishlash xotirani tejaydi.

## Qachon qo'llamaslik kerak

- **Dinamik, ko'p ixtiyoriy filtrli so'rovlar.** `query!` literal SQL talab qiladi. 10 ta ixtiyoriy filtr bo'lsa, kombinatsiyalar uchun `sqlx::QueryBuilder` (qiymatlarni baribir bind qiladi) yoki alohida qatlam kerak. Bunday joyda makros tekshiruvidan voz kechasiz va testlar bilan qoplaysiz.
- **Sxema tez-tez o'zgaradigan va jamoa katta bo'lgan loyiha, `prepare` intizomisiz.** `.sqlx` eskirsa, kimdir eski metama'lumot bilan yig'adi, qiymat bazada boshqacha. `prepare --check` ni CI'ga qo'shing yoki makrolarni ishlatmang.
- **Pool hajmini "qancha ko'p, shuncha yaxshi" deb qo'yish.** PostgreSQL default `max_connections` 100 (bu mashinada tekshirildi). Servisning 8 nusxasi `max_connections(20)` bilan yuklanganda 160 ulanish so'raydi va serverdan `too many clients` xatosi keladi. Jami limitdan kichik hajm yoki PgBouncer kabi pooler tanlang. Katta pool bazaga ko'proq parallel ish beradi, lekin tezlashtirmaydi: bazaning CPU va disk imkoniyati cheklangan.
- **Ulanishni qo'lda ushlab turish.** `pool.acquire()` natijasini uzoq saqlash yoki `.await` bilan tashqi servisni kutish pool'ni quritadi. Odatda `&pool` ni to'g'ridan-to'g'ri executor sifatida uzating: har so'rov o'z ulanishini oladi va tugagach qaytaradi.
- **ORM kerak bo'lgan joyda sqlx.** Murakkab munosabatlar grafi (eager loading, migratsiya generatsiyasi, soft-delete konvensiyalari) sqlx'da qo'lda yoziladi. Boshqa tomondan SQL ustidan to'liq nazorat va kutilmagan so'rovlar (N+1) yo'qligi sqlx'ning ustunligi.
- **Prepared statement'larni ulanish pooler'i bilan.** sqlx har ulanishda so'rovlarni tayyorlab keshlaydi (default 100 ta). Ba'zi pooler rejimlari (masalan, PgBouncer transaction rejimi) bunday ulanishlarni qo'llamaydi; bunday muhitda `persistent(false)` va pooler hujjatini tekshiring (bu darsda sinalmagan).

## Boshqa tillar bilan: Node.js va Go

`pg` kutubxonasida `new Pool({ max: 10 })` xuddi shu g'oya, lekin so'rovlar `client.query('... $1', [id])` ko'rinishida: parametrlar massivda, natija tipsiz (`rows: any[]`). Tip uchun TypeScript interfeysi yozasiz va u bazadan sinxronlanmaydi. Prisma tipni sxemadan yaratadi, lekin bu alohida DSL va generatsiya qadami. sqlx'da SQL oddiy, tip esa sxemadan to'g'ridan-to'g'ri keladi.

Go'da `database/sql` pool'ni o'zi boshqaradi (`SetMaxOpenConns`), so'rovlar `QueryRow(ctx, "... $1", id).Scan(&x)`. `Scan` tipni runtime'da tekshiradi, xuddi sqlx'ning makrossiz `query_as`i kabi. Compile-time tekshiruv uchun Go'da `sqlc` ishlatiladi: SQL fayllaridan kod generatsiya qiladi. Bu sqlx makrosining g'oyasiga o'xshaydi, farqi: sqlc alohida generatsiya bosqichi, sqlx esa kompilyatorning o'zi.

## Xulosa

- `PgPool` ulanishlar to'plami: `Clone` arzon (`Arc`), band bo'lsa `acquire_timeout` gacha kutadi, so'ng `PoolTimedOut`. Default `max_connections` 10; hajm serverning jami limitiga qarab tanlanadi.
- Qiymatlarni doimo `$1` va `.bind()` bilan bering. sqlx 0.9 dinamik SQL satrini `SqlSafeStr` orqali rad etadi; `AssertSqlSafe` istisno bo'lib review'da ko'rinadi.
- `query_as` + `FromRow` tipni qatorni o'qish paytida tekshiradi (runtime'da `Err`); `query!`/`query_as!` sxemani kompilyatsiyada bazadan so'rab, ustun nomi, parametr va natija tiplarini tekshiradi.
- Ifoda ustunlari uchun nullability'ni `"n!"` va `"n?"` bilan aniqlang; `NOT NULL` bo'lmagan jadval ustunlari `Option` bo'ladi.
- Offline rejim: `cargo sqlx prepare` `.sqlx` ni yozadi, CI'da `prepare --check`; `DATABASE_URL` `.sqlx` dan ustun, `SQLX_OFFLINE=true` majburlaydi.
- `fetch_one`, `fetch_optional`, `fetch_all`, `fetch` (oqim) va `execute` natija shaklini belgilaydi; xatolarni (`RowNotFound`, unique violation) tanib olish va ularni HTTP javobiga aylantirish uchun 80-darsga o'ting.
