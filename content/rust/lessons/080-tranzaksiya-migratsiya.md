---
n: 80
slug: tranzaksiya-migratsiya
title: "Tranzaksiyalar, migratsiyalar va repository qatlami"
summary: "sqlx tranzaksiyalari (begin, commit, Drop orqali rollback), shartli UPDATE bilan poyga holatlarini yopish, migratsiyalar (migrate!, _sqlx_migrations, checksum), paketli yozuv va idempotentlik hamda repository qatlami va xatolarni domen darajasida tasniflash."
duration: 55
sources:
  - id: sqlx-docs
    note: "Transaction (begin, commit, rollback, Drop xatti-harakati), migrate::Migrator va MigrateError, DatabaseError::is_unique_violation"
  - id: sqlx
    note: "sqlx-cli README: migrations papkasi va fayl nomlari, reversible migratsiyalar; examples/postgres/transaction"
  - id: pg-docs
    note: "Transaction Isolation (Read Committed), Explicit Locking (SELECT FOR UPDATE), INSERT ... ON CONFLICT va UNNEST"
quiz:
  - q: "Funksiyada `let mut tx = pool.begin().await?;` dan keyin birinchi UPDATE bajarildi, ikkinchi so'rovda `?` xato qaytardi va funksiya `Err` bilan tugadi. `tx.commit()` chaqirilmagan. Birinchi UPDATE taqdiri qanday?"
    options:
      - "Saqlanadi: tranzaksiya ichida ham har bir `execute` o'zini alohida commit qiladi"
      - "Bekor qilinadi: commit qilinmagan `Transaction` qiymati `Drop` da rollback boshlaydi"
      - "Noaniq: tranzaksiya ochiq qoladi va ulanish pool'ga umuman qaytmaydi"
      - "Saqlanadi: `Transaction` `Drop` da qolgan o'zgarishlarni avtomatik commit qiladi"
    answer: 1
    explain: "`Transaction` qiymati drop bo'lganda, agar `commit` yoki `rollback` chaqirilmagan bo'lsa, sqlx rollback'ni navbatga qo'yadi va u ulanishning keyingi ishlatilishida (pool'ga qaytarilganda ham) bajariladi. Shu sabab `?` bilan erta chiqish xavfsiz: o'zgarishlar saqlanmaydi."
  - q: "`tx.commit().await?;` dan keyin `sqlx::query(...).execute(&mut *tx)` yozilsa, nima bo'ladi?"
    options:
      - "Runtime'da `Error::PoolClosed`: commit ulanishni yopgani uchun so'rov rad etiladi"
      - "Commit'dan keyin yangi tranzaksiya avtomatik ochiladi va so'rov uning ichida ketadi"
      - "So'rov tranzaksiyadan tashqarida, shu ulanishda oddiy autocommit rejimida bajariladi"
      - "Kompilyatsiya xatosi E0382: `commit` `self`ni iste'mol qilgan, `tx` ko'chirilgan"
    answer: 3
    explain: "`commit(mut self)` tranzaksiyaning egaligini oladi, shuning uchun commit'dan keyin `tx`dan foydalanish ownership qoidasi bilan taqiqlanadi (10-dars). Boshqa tillarda bu xato runtime'da, 'tranzaksiya allaqachon yopilgan' xabari bilan chiqadi."
  - q: "Ikki so'rov bir vaqtda bitta bo'sh qurilmaga ikki xil buyurtma biriktirmoqchi. Kod `UPDATE devices SET status='busy' WHERE id=$1 AND status='idle'` va `rows_affected()` ni tekshiradi. Natija qanday bo'ladi?"
    options:
      - "Ikkalasida ham 1 qator o'zgaradi: PostgreSQL parallel UPDATE'larni birlashtirib bajaradi"
      - "Ikkalasi ham `deadlock detected` xatosini oladi, chunki bitta qatorni bir vaqtda qulflaydi"
      - "Biri 1 qator o'zgartiradi, ikkinchisi kutib, shartni qayta tekshiradi va 0 oladi"
      - "Ikkalasi ham 1 qator ko'radi, lekin Read Committed keyin bittasini commit paytida bekor qiladi"
    answer: 2
    explain: "Read Committed rejimida UPDATE topgan qatorni qulflaydi; parallel UPDATE qulf bo'shaguncha kutadi va qatorning yangi versiyasi bo'yicha WHERE shartini qayta tekshiradi: `status='idle'` endi to'g'ri kelmaydi. Shartli UPDATE va `rows_affected` ochiq `SELECT ... FOR UPDATE`siz atomik 'claim' beradi. Misolda tekshirilgan: 1 muvaffaqiyat, 1 rad."
  - q: "`0001_devices.sql` migratsiyasi production'da qo'llangan. Keyin kimdir fayl ichiga izoh qo'shib commit qildi. Servis keyingi ishga tushishda nima qiladi?"
    options:
      - "`VersionMismatch` bilan to'xtaydi: saqlangan checksum fayl bilan mos kelmaydi"
      - "Sezmaydi: 0001 versiyasi `_sqlx_migrations` da borligi uchun fayl o'qilmaydi"
      - "Migratsiyani qayta qo'llaydi va `table already exists` xatosini chiqaradi"
      - "Izoh SQL'ni o'zgartirmagani uchun faqat ogohlantirish yozib, davom etadi"
    answer: 0
    explain: "sqlx har qo'llangan migratsiyaning checksum'ini saqlaydi va keyingi `run` da fayl bilan solishtiradi. Hatto bo'sh joy yoki izoh o'zgarishi ham xato beradi. Qo'llangan migratsiyani tahrirlamang, o'zgarishni yangi migratsiyada qiling."
  - q: "Qurilma bir xil telemetriya paketini tarmoq xatosi sababli ikki marta yubordi. `INSERT ... ON CONFLICT (device_id, seq) DO NOTHING` bilan qanday natija bo'ladi?"
    options:
      - "Ikkinchi `INSERT` unique violation xatosi bilan rad etilib, `?` orqali `Err` qaytadi"
      - "Takror qatorlar ham qo'shiladi: `ON CONFLICT` faqat `UPDATE` so'rovlarida ta'sir qiladi"
      - "Takrorlar tashlab yuboriladi, `rows_affected()` esa faqat qo'shilganlarni sanaydi"
      - "Eski qatorlar yangi qiymatlar bilan almashtiriladi va ular ham sanaladi"
    answer: 2
    explain: "`DO NOTHING` ziddiyatli qatorni jimgina tashlaydi, shuning uchun qayta yuborish xavfsiz (idempotent). Almashtirish kerak bo'lsa, `DO UPDATE SET ...` yoziladi. Narxi: haqiqiy xato (masalan, noto'g'ri qiymatli takror) ham yashirinishi mumkin."
  - q: "Handler tranzaksiya ochib, ichida tashqi to'lov servisiga HTTP so'rov yuboradi (javob 2 soniya). Eng jiddiy xavf nima?"
    options:
      - "Kompilyator rad etadi: `Transaction` ushlab turib tashqi `.await` qilib bo'lmaydi"
      - "Ulanish va qator qulflari HTTP javobi kelguncha band qoladi, pool tugashi mumkin"
      - "sqlx tranzaksiyani 1 soniyadan keyin avtomatik yopadi va keyingi so'rov xato beradi"
      - "Xavf yo'q: `.await` thread bilan birga ulanish va qulflarni ham boshqalarga bo'shatadi"
    answer: 1
    explain: "Async `.await` thread'ni bo'shatadi, lekin ulanish va PostgreSQL qulflari tranzaksiya tugaguncha band: kutayotgan so'rovlar to'planadi, pool tugaydi va tashqi servis sekinlashsa butun servis to'xtaydi. Tashqi chaqiruvlarni tranzaksiyadan tashqarida bajaring yoki outbox naqshidan foydalaning. Tranzaksiya faqat bazadagi qisqa, bog'liq o'zgarishlarni o'rasin."
task:
  title: "O'rtada uzilgan yozuvni tranzaksiya bilan atomik qiling"
  prompt: |
    Starter'dagi `close_order` ikkita UPDATE'ni alohida bajaradi: buyurtmani `done` qiladi, keyin qurilmani `idle` qiladi. `fail_midway = true` bo'lganda funksiya ikkalasi orasida xato bilan chiqadi, natijada buyurtma `done`, qurilma esa `busy` qoladi: ma'lumot nomuvofiq.

    `close_order`ni tranzaksiya ichiga oling: ikkala UPDATE `&mut *tx` bilan bajarilsin va faqat oxirida `commit()`. Xato bo'lganda hech narsa saqlanmasin (rollback `Drop` orqali). `main` va `show` o'zgarmasin.

    Jadvallar: `devices(id, plate, status)` va `orders(id, customer, device_id, status)`, status qiymatlari: devices `idle|busy|offline`, orders `new|assigned|done`. Cargo.toml: `sqlx = { version = "0.9.1", features = ["postgres", "runtime-tokio"] }`, `tokio = { version = "1", features = ["full"] }`. `DATABASE_URL` migratsiyalar qo'llangan bazaga ishora qilsin.
  lang: rust
  starter: |
    use sqlx::{PgPool, postgres::PgPoolOptions};

    async fn close_order(pool: &PgPool, order_id: i64, fail_midway: bool) -> Result<(), sqlx::Error> {
        sqlx::query("UPDATE orders SET status = 'done' WHERE id = $1")
            .bind(order_id)
            .execute(pool)
            .await?;

        if fail_midway {
            return Err(sqlx::Error::Protocol("o'rtada uzilish (sinov)".into()));
        }

        sqlx::query(
            "UPDATE devices SET status = 'idle'
             WHERE id = (SELECT device_id FROM orders WHERE id = $1)",
        )
        .bind(order_id)
        .execute(pool)
        .await?;
        Ok(())
    }

    async fn show(pool: &PgPool, label: &str) -> Result<(), sqlx::Error> {
        let order: String = sqlx::query_scalar("SELECT status FROM orders WHERE id = 1")
            .fetch_one(pool)
            .await?;
        let device: String = sqlx::query_scalar("SELECT status FROM devices WHERE id = 1")
            .fetch_one(pool)
            .await?;
        println!("{label}: buyurtma={order}, qurilma={device}");
        Ok(())
    }

    async fn reset(pool: &PgPool) -> Result<(), sqlx::Error> {
        sqlx::query("TRUNCATE orders, devices RESTART IDENTITY CASCADE")
            .execute(pool)
            .await?;
        sqlx::query("INSERT INTO devices (plate, status) VALUES ('01A123BC', 'busy')")
            .execute(pool)
            .await?;
        sqlx::query("INSERT INTO orders (customer, device_id, status) VALUES ('Chilonzor ombori', 1, 'assigned')")
            .execute(pool)
            .await?;
        Ok(())
    }

    #[tokio::main]
    async fn main() -> Result<(), sqlx::Error> {
        let url = std::env::var("DATABASE_URL").expect("DATABASE_URL kerak");
        let pool = PgPoolOptions::new()
            .max_connections(2)
            .connect(&url)
            .await?;

        reset(&pool).await?;
        let r = close_order(&pool, 1, true).await;
        println!("o'rtada uzilish: {}", r.unwrap_err());
        show(&pool, "uzilishdan keyin").await?;

        reset(&pool).await?;
        close_order(&pool, 1, false).await?;
        show(&pool, "muvaffaqiyatli").await?;
        Ok(())
    }
  solution: |
    use sqlx::{PgPool, postgres::PgPoolOptions};

    async fn close_order(pool: &PgPool, order_id: i64, fail_midway: bool) -> Result<(), sqlx::Error> {
        let mut tx = pool.begin().await?;

        sqlx::query("UPDATE orders SET status = 'done' WHERE id = $1")
            .bind(order_id)
            .execute(&mut *tx)
            .await?;

        if fail_midway {
            return Err(sqlx::Error::Protocol("o'rtada uzilish (sinov)".into()));
        }

        sqlx::query(
            "UPDATE devices SET status = 'idle'
             WHERE id = (SELECT device_id FROM orders WHERE id = $1)",
        )
        .bind(order_id)
        .execute(&mut *tx)
        .await?;

        tx.commit().await?;
        Ok(())
    }

    async fn show(pool: &PgPool, label: &str) -> Result<(), sqlx::Error> {
        let order: String = sqlx::query_scalar("SELECT status FROM orders WHERE id = 1")
            .fetch_one(pool)
            .await?;
        let device: String = sqlx::query_scalar("SELECT status FROM devices WHERE id = 1")
            .fetch_one(pool)
            .await?;
        println!("{label}: buyurtma={order}, qurilma={device}");
        Ok(())
    }

    async fn reset(pool: &PgPool) -> Result<(), sqlx::Error> {
        sqlx::query("TRUNCATE orders, devices RESTART IDENTITY CASCADE")
            .execute(pool)
            .await?;
        sqlx::query("INSERT INTO devices (plate, status) VALUES ('01A123BC', 'busy')")
            .execute(pool)
            .await?;
        sqlx::query("INSERT INTO orders (customer, device_id, status) VALUES ('Chilonzor ombori', 1, 'assigned')")
            .execute(pool)
            .await?;
        Ok(())
    }

    #[tokio::main]
    async fn main() -> Result<(), sqlx::Error> {
        let url = std::env::var("DATABASE_URL").expect("DATABASE_URL kerak");
        let pool = PgPoolOptions::new()
            .max_connections(2)
            .connect(&url)
            .await?;

        reset(&pool).await?;
        let r = close_order(&pool, 1, true).await;
        println!("o'rtada uzilish: {}", r.unwrap_err());
        show(&pool, "uzilishdan keyin").await?;

        reset(&pool).await?;
        close_order(&pool, 1, false).await?;
        show(&pool, "muvaffaqiyatli").await?;
        Ok(())
    }
  solutionNotes: |
    - `pool.begin()` ulanishni pool'dan olib `BEGIN` yuboradi. Ikkala `execute` ga `&mut *tx` beriladi, ya'ni bitta ulanishda bitta tranzaksiya ichida ishlaydi (`pool` berilsa, alohida ulanish va alohida commit bo'lardi).
    - `fail_midway` yo'lida funksiya `Err` bilan chiqadi, `tx` drop bo'ladi va commit bo'lmagani uchun rollback navbatga qo'yiladi: buyurtma `assigned`, qurilma `busy` qoladi.
    - `tx.commit()` `self`ni iste'mol qiladi: commit'dan keyin `tx` ishlatib bo'lmaydi, xato bilan tugagan yo'lda esa commit chaqirilishi mumkin emas. Bu `defer tx.Rollback()` kabi intizomni kompilyatorga yuklaydi.
    - Ikki UPDATE o'rniga bitta CTE (`WITH ... UPDATE`) ham yozish mumkin, lekin umumiy qoida shu: bir nechta bog'liq o'zgarish bo'lsa, tranzaksiya.
    - Hozirgi starter va yechim funksiyalarini `Result<(), sqlx::Error>` bilan qoldirdik. Real servisda repository xatoni domen xatosiga (RepoError) o'giradi.
  checklist:
    - "`fail_midway = true` dan keyin buyurtma `assigned`, qurilma `busy` (nomuvofiqlik yo'q)"
    - "`fail_midway = false` dan keyin buyurtma `done`, qurilma `idle`"
    - "Ikkala UPDATE `&mut *tx` bilan bajarilgan, `pool` bilan emas"
    - "`commit()` faqat ikkala UPDATE'dan keyin chaqirilgan"
    - "`main` va `show` o'zgarmagan"
---

## Muammo

Bitta HTTP so'rov ko'pincha bazada bir nechta o'zgarish qiladi. Buyurtmani qurilmaga biriktirish: buyurtma qatorini yangilash, qurilmani band qilish, jurnalga yozish. Agar ikkinchi qadamda xato chiqsa va birinchisi saqlanib qolgan bo'lsa, ma'lumot nomuvofiq bo'ladi: buyurtma "biriktirildi", qurilma esa bo'sh turibdi va uni boshqa buyurtmaga ham berish mumkin. Bunday xatolar qayta ishlab chiqarilishi qiyin va ko'pincha faqat yuklama ostida chiqadi.

Ikkinchi muammo sxema evolyutsiyasi. Servisning bazasi unga qaraganda uzoqroq yashaydi: har yangi funksiya ustun yoki jadval qo'shadi. Qo'lda `psql` ga yopishtirilgan DDL buyruqlari bir muhitda bor, boshqasida yo'q. Uchinchi muammo: SQL so'rovlari handler'lar ichida tarqalib ketsa, HTTP qatlami `sqlx::Error` va PostgreSQL xato kodlarini bilishga majbur bo'ladi.

Node.js'da bular Prisma `$transaction`, knex `trx`, migratsiya vositalari va "service/repository" qatlamlari bilan hal qilinadi. sqlx bu ishlarni kam abstraksiya bilan beradi: tranzaksiya oddiy qiymat va uning umri Rust ownership bilan boshqariladi (10-dars), migratsiyalar oddiy SQL fayllar va ular binary ichiga joylanadi. Bu dars 79-darsdagi pool va so'rovlar ustiga qurilgan: tranzaksiya, shartli yangilash bilan poyga holati, migratsiya mexanikasi, paketli yozuv va repository qatlami. Barcha kod PostgreSQL 16 ga qarshi ishga tushirilgan.

## Asosiy g'oya

### Tranzaksiya: begin, commit, Drop

`pool.begin().await?` pool'dan ulanish olib, `BEGIN` yuboradi va `Transaction` qiymatini qaytaradi. So'rovlar `&mut *tx` bilan bajariladi (tranzaksiya o'zi ulanishga `Deref`), ya'ni ularning hammasi bitta ulanishda va bitta tranzaksiyada ishlaydi. `pool` bilan chaqirilgan so'rov esa boshqa ulanishdan o'tadi va tranzaksiyaga kirmaydi. Oxirida `tx.commit().await?` o'zgarishlarni saqlaydi.

Eng muhim qoida `Drop`da. `Transaction` drop bo'lganda, agar `commit` yoki `rollback` chaqirilmagan bo'lsa, sqlx rollback'ni **navbatga qo'yadi**: u ulanishning keyingi asinxron ishlatilishida (ulanish pool'ga qaytarilganda ham) bajariladi. Bu `Drop` async bo'la olmasligi sababli: destruktor ichida `.await` yozib bo'lmaydi (Drop 10 va 48-darslarda). Amalda sizga kerak bo'lgani: funksiyadan `?` bilan erta chiqish o'zgarishlarni bekor qiladi. Go'da buni `defer tx.Rollback()` bilan qo'lda ta'minlaysiz, Node'da `try/catch` ichida `await trx.rollback()`; Rust'da RAII (10-dars) buni kompilyatorga yuklaydi.

Mexanizmni Playground'da ishlaydigan modelda ko'ramiz. Model sqlx ichini emas, **qoidani** ko'rsatadi: tranzaksiya nusxada ishlaydi, `commit(self)` natijani asl holatga o'tkazadi, commit bo'lmasa `Drop` bekor qiladi. Maqsad: buyurtma va qurilma o'zgarishlari ikkalasi birga yoki hech biri:

```rust run
use std::collections::HashMap;

#[derive(Clone, Default, Debug)]
struct State {
    device_busy: HashMap<u32, bool>,
    order_device: HashMap<u32, Option<u32>>,
}

struct Db {
    state: State,
}

// Tranzaksiya: o'zgarishlar nusxada yig'iladi, commit bo'lsa asl holatga o'tadi.
struct Tx<'a> {
    db: &'a mut Db,
    working: State,
    finished: bool,
}

impl Db {
    fn begin(&mut self) -> Tx<'_> {
        let working = self.state.clone();
        println!("  BEGIN");
        Tx {
            db: self,
            working,
            finished: false,
        }
    }
}

impl Tx<'_> {
    // sqlx'dagi kabi: commit self'ni iste'mol qiladi, keyin tx ishlatib bo'lmaydi.
    fn commit(mut self) {
        self.db.state = std::mem::take(&mut self.working);
        self.finished = true;
        println!("  COMMIT");
    }
}

impl Drop for Tx<'_> {
    fn drop(&mut self) {
        if !self.finished {
            println!("  ROLLBACK (commit chaqirilmadi)");
        }
    }
}

fn assign_order(db: &mut Db, order: u32, device: u32) -> Result<(), String> {
    let mut tx = db.begin();

    let busy = tx.working.device_busy.entry(device).or_insert(false);
    if *busy {
        return Err(format!("qurilma #{device} band")); // tx shu yerda drop bo'ladi
    }
    *busy = true;
    println!("  qurilma #{device} band qilindi (tranzaksiya ichida)");

    match tx.working.order_device.get_mut(&order) {
        Some(slot @ None) => *slot = Some(device),
        _ => return Err(format!("buyurtma #{order} biriktirib bo'lmaydi")),
    }

    tx.commit();
    Ok(())
}

fn main() {
    let mut db = Db {
        state: State::default(),
    };
    db.state.device_busy.insert(1, false);
    db.state.device_busy.insert(2, false);
    db.state.order_device.insert(10, None);
    db.state.order_device.insert(11, None);

    println!("1) muvaffaqiyatli:");
    println!("  natija: {:?}", assign_order(&mut db, 10, 1));

    println!("2) qurilma band:");
    println!("  natija: {:?}", assign_order(&mut db, 11, 1));

    println!("3) buyurtma allaqachon biriktirilgan (qurilma #2 ham qaytishi kerak):");
    println!("  natija: {:?}", assign_order(&mut db, 10, 2));

    println!("yakuniy holat:");
    let mut busy: Vec<_> = db.state.device_busy.iter().collect();
    busy.sort();
    println!("  qurilmalar: {busy:?}");
    println!("  buyurtma #10: {:?}", db.state.order_device[&10]);
}
```

```text
1) muvaffaqiyatli:
  BEGIN
  qurilma #1 band qilindi (tranzaksiya ichida)
  COMMIT
  natija: Ok(())
2) qurilma band:
  BEGIN
  ROLLBACK (commit chaqirilmadi)
  natija: Err("qurilma #1 band")
3) buyurtma allaqachon biriktirilgan (qurilma #2 ham qaytishi kerak):
  BEGIN
  qurilma #2 band qilindi (tranzaksiya ichida)
  ROLLBACK (commit chaqirilmadi)
  natija: Err("buyurtma #10 biriktirib bo'lmaydi")
yakuniy holat:
  qurilmalar: [(1, true), (2, false)]
  buyurtma #10: Some(1)
```

Uchinchi holat o'rgatuvchi: qurilma #2 tranzaksiya ichida band qilindi, keyin buyurtma biriktirilmaganini bilib `Err` qaytdi, `tx` drop bo'ldi va qurilma #2 asl holatiga (`false`) qaytdi. Yakuniy holatda faqat birinchi muvaffaqiyatli biriktirish qoldi.

`commit` `self`ni iste'mol qilishi ham modelda, ham sqlx'da bir xil. Commit'dan keyin tranzaksiyani ishlatish kompilyatsiya xatosi. Bu kod kompilyatsiya bo'lmaydi:

```rust
async fn close_order(pool: &PgPool, order_id: i64) -> Result<(), sqlx::Error> {
    let mut tx = pool.begin().await?;
    sqlx::query("UPDATE orders SET status = 'done' WHERE id = $1")
        .bind(order_id)
        .execute(&mut *tx)
        .await?;
    tx.commit().await?;

    sqlx::query("UPDATE devices SET status = 'idle' WHERE id = (SELECT device_id FROM orders WHERE id = $1)")
        .bind(order_id)
        .execute(&mut *tx)
        .await?;
    Ok(())
}
```

```text
error[E0382]: borrow of moved value: `tx`
   --> src/bin/e80a.rs:13:24
    |
  4 |     let mut tx = pool.begin().await?;
    |         ------ move occurs because `tx` has type `Transaction<'_, Postgres>`, which does not implement the `Copy` trait
...
  9 |     tx.commit().await?;
    |        -------- `tx` moved due to this method call
...
 13 |         .execute(&mut *tx)
    |                        ^^ value borrowed here after move
    |
note: `sqlx::Transaction::<'c, DB>::commit` takes ownership of the receiver `self`, which moves `tx`
```

Xato xabari muammoni aniq aytadi: `commit` `self`ni oladi. Boshqa tillarda "commit'dan keyingi so'rov" runtime xatosi yoki, undan yomoni, tranzaksiyadan tashqarida jimgina bajarilgan so'rov bo'ladi.

### Poyga holati: shartli UPDATE

Tranzaksiyaning o'zi bir vaqtdagi so'rovlardan himoya qilmaydi. PostgreSQL'ning default izolyatsiya darajasi Read Committed: ikki tranzaksiya bir xil qatorni o'qib, ikkalasi ham "bo'sh" deb qaror qilishi mumkin. Agar kod avval `SELECT status` qilib, keyin Rust'da tekshirib, keyin `UPDATE` qilsa, orada boshqa so'rov kirib ketadi (check-then-act poygasi). Yechim: tekshiruvni UPDATE'ning o'ziga ko'chirish va `rows_affected()` ga qarash:

```text
UPDATE devices SET status = 'busy' WHERE id = $1 AND status = 'idle'
```

Parallel ikki shunday UPDATE bo'lsa, birinchisi qatorni qulflaydi, ikkinchisi qulf bo'shaguncha kutadi, so'ng qatorning yangi versiyasi bo'yicha `WHERE`ni qayta tekshiradi: `status = 'idle'` endi yolg'on va 0 qator o'zgaradi. Natijada aniq bitta "yutuvchi" bor va uni ochiq qulfsiz bilasiz. Murakkab holatlarda (o'qish, hisoblash, yozish) `SELECT ... FOR UPDATE` qatorni oldindan qulflaydi. Yuqori izolyatsiya (`SERIALIZABLE`) ham bor, lekin u xatolarda butun tranzaksiyani qayta urinishni talab qiladi.

### Migratsiyalar

Migratsiya - raqamlangan SQL fayl: `migrations/0001_devices.sql`, `0002_orders.sql`. Nom `<versiya>_<tavsif>.sql` formatida bo'lishi shart (sqlx 0.9 formatga mos kelmagan `.sql` faylni xato bilan rad etadi). Uch migratsiya shunday:

```sql
CREATE TABLE devices (
    id     BIGSERIAL PRIMARY KEY,
    plate  TEXT NOT NULL UNIQUE,
    status TEXT NOT NULL DEFAULT 'idle' CHECK (status IN ('idle', 'busy', 'offline'))
);
```

```sql
CREATE TABLE orders (
    id         BIGSERIAL PRIMARY KEY,
    customer   TEXT NOT NULL,
    device_id  BIGINT REFERENCES devices (id),
    status     TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'assigned', 'done')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX orders_device ON orders (device_id) WHERE device_id IS NOT NULL;
```

```sql
CREATE TABLE readings (
    device_id BIGINT NOT NULL REFERENCES devices (id),
    seq       BIGINT NOT NULL,
    lat       DOUBLE PRECISION NOT NULL,
    lon       DOUBLE PRECISION NOT NULL,
    PRIMARY KEY (device_id, seq)
);
```

Kodda `sqlx::migrate!("./migrations/r080").run(&pool).await?` yetarli. Makro papkani **kompilyatsiya vaqtida** o'qib, SQL'ni binary ichiga joylaydi, shuning uchun deploy paytida fayl tizimi kerak emas. `run` birinchi chaqirilganda `_sqlx_migrations` jadvalini yaratadi va har qo'llangan migratsiya uchun versiya, tavsif, muvaffaqiyat belgisi va **checksum**ni yozadi. Keyingi `run` faqat yangi versiyalarni qo'llaydi. Bir vaqtda ishga tushgan bir nechta nusxa bir-birini buzmasligi uchun migrator PostgreSQL advisory lock oladi (`locking` default holatda yoqilgan).

Checksum qo'llangan migratsiyani tahrirlashdan himoya qiladi. `0001_devices.sql` qo'llanganidan keyin faylga bitta izoh qo'shdik va qayta kompilyatsiya qilib ishga tushirdik:

```text
Error: VersionMismatch(1)
```

`VersionMismatch(1)` xabarining to'liq matni: `migration 1 was previously applied but has been modified`. Qoida: qo'llangan migratsiyani hech qachon o'zgartirmang, yangi migratsiya yozing (`0004_add_model.sql`). Orqaga qaytariladigan (`.up.sql`/`.down.sql`) migratsiyalar `sqlx-cli` bilan yaratiladi, lekin bu darsda ishlatilmadi (sqlx-cli o'rnatilmagan, shuning uchun ularni sinab ko'rmadik). Production'da `down` ko'p hollarda ishlatilmaydi: xavfsiz yo'l oldinga yuruvchi tuzatuvchi migratsiya.

## Chuqurroq: repository va xato tasnifi

### Repository nima uchun

Repository - bazaga murojaat qiladigan kod uchun yagona joy: handler `repo.assign_order(order, device)` deydi, SQL, tranzaksiya va sqlx xatolari esa repository ichida qoladi. Foyda: (1) HTTP qatlami `sqlx` ni bilmaydi, (2) xatolar domen tilida (`DeviceUnavailable`), (3) bir xil so'rovlar bir joyda, (4) testda repository'ni almashtirish mumkin (83-dars). Xatolarni repository tasniflaydi: unique constraint buzilishi `PlateTaken`, shartli UPDATE'da 0 qator `DeviceUnavailable`. HTTP javobiga aylantirish keyingi qatlamda, 77-darsdagi `AppError` va `From<RepoError>` orqali (409 va 404).

Quyidagi dastur butun mexanikani bitta joyda ko'rsatadi: migratsiyalar, `FleetRepo` va uning to'rtta metodi, poyga holati va paketli yozuv. Kod PostgreSQL 16 bilan sinalgan. Makrolar sxemani kompilyatsiya paytida bazadan oldi (ishlab chiqish bazasi), dastur esa toza bazada migratsiyalar bilan ishga tushdi, ya'ni ikkita alohida baza ishlatildi: bu sxema migratsiyalardan kelgani va makroslar shu sxemaga qarshi tekshirilgani amaliyotdagi ish tartibi:

```rust
use sqlx::{Error as SqlxError, PgPool, postgres::PgPoolOptions};

#[derive(Debug, thiserror::Error)]
enum RepoError {
    #[error("davlat raqami band: {0}")]
    PlateTaken(String),
    #[error("qurilma #{0} band yoki mavjud emas")]
    DeviceUnavailable(i64),
    #[error("buyurtma #{0} biriktirib bo'lmaydi")]
    OrderNotAssignable(i64),
    #[error(transparent)]
    Db(#[from] SqlxError),
}

#[derive(Clone)]
struct FleetRepo {
    pool: PgPool,
}

struct Reading {
    seq: i64,
    lat: f64,
    lon: f64,
}

impl FleetRepo {
    async fn create_device(&self, plate: &str) -> Result<i64, RepoError> {
        let res = sqlx::query_scalar!(
            "INSERT INTO devices (plate) VALUES ($1) RETURNING id",
            plate
        )
        .fetch_one(&self.pool)
        .await;
        match res {
            Ok(id) => Ok(id),
            Err(SqlxError::Database(e)) if e.is_unique_violation() => {
                Err(RepoError::PlateTaken(plate.to_string()))
            }
            Err(e) => Err(e.into()),
        }
    }

    async fn create_order(&self, customer: &str) -> Result<i64, RepoError> {
        let id = sqlx::query_scalar!(
            "INSERT INTO orders (customer) VALUES ($1) RETURNING id",
            customer
        )
        .fetch_one(&self.pool)
        .await?;
        Ok(id)
    }

    // Ikki o'zgarish bitta tranzaksiyada: yo ikkalasi, yo hech biri.
    async fn assign_order(&self, order_id: i64, device_id: i64) -> Result<(), RepoError> {
        let mut tx = self.pool.begin().await?;

        let claimed = sqlx::query!(
            "UPDATE devices SET status = 'busy' WHERE id = $1 AND status = 'idle'",
            device_id
        )
        .execute(&mut *tx)
        .await?
        .rows_affected();
        if claimed == 0 {
            return Err(RepoError::DeviceUnavailable(device_id)); // tx drop: ROLLBACK
        }

        let assigned = sqlx::query!(
            "UPDATE orders SET device_id = $1, status = 'assigned' WHERE id = $2 AND status = 'new'",
            device_id,
            order_id
        )
        .execute(&mut *tx)
        .await?
        .rows_affected();
        if assigned == 0 {
            return Err(RepoError::OrderNotAssignable(order_id)); // qurilma ham qaytadi
        }

        tx.commit().await?;
        Ok(())
    }

    // Bitta so'rovda butun paket; takror (device_id, seq) e'tiborsiz qoldiriladi.
    async fn insert_readings(&self, device_id: i64, batch: &[Reading]) -> Result<u64, RepoError> {
        let seqs: Vec<i64> = batch.iter().map(|r| r.seq).collect();
        let lats: Vec<f64> = batch.iter().map(|r| r.lat).collect();
        let lons: Vec<f64> = batch.iter().map(|r| r.lon).collect();
        let done = sqlx::query!(
            "INSERT INTO readings (device_id, seq, lat, lon)
             SELECT $1, * FROM UNNEST($2::bigint[], $3::float8[], $4::float8[])
             ON CONFLICT (device_id, seq) DO NOTHING",
            device_id,
            &seqs,
            &lats,
            &lons
        )
        .execute(&self.pool)
        .await?;
        Ok(done.rows_affected())
    }

    async fn device_status(&self, id: i64) -> Result<String, RepoError> {
        Ok(
            sqlx::query_scalar!("SELECT status FROM devices WHERE id = $1", id)
                .fetch_one(&self.pool)
                .await?,
        )
    }
}

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    let url = std::env::var("DATABASE_URL")?;
    let pool = PgPoolOptions::new()
        .max_connections(5)
        .connect(&url)
        .await?;

    // Migratsiyalar binary ichiga kompilyatsiya vaqtida joylanadi.
    sqlx::migrate!("./migrations/r080").run(&pool).await?;
    let applied = sqlx::query_scalar::<_, i64>("SELECT count(*) FROM _sqlx_migrations")
        .fetch_one(&pool)
        .await?;
    println!("qo'llangan migratsiyalar: {applied}");

    let repo = FleetRepo { pool };
    let d1 = repo.create_device("01A123BC").await?;
    let d2 = repo.create_device("01B777AA").await?;
    println!(
        "takror plate: {}",
        repo.create_device("01A123BC").await.unwrap_err()
    );

    let (o1, o2, o3) = (
        repo.create_order("Chilonzor ombori").await?,
        repo.create_order("Yunusobod do'koni").await?,
        repo.create_order("Sergeli bozori").await?,
    );

    // 1. Muvaffaqiyatli biriktirish.
    repo.assign_order(o1, d1).await?;
    println!("d1 holati: {}", repo.device_status(d1).await?);

    // 2. Qurilma band: xato, hech narsa o'zgarmaydi.
    println!(
        "band qurilma: {}",
        repo.assign_order(o2, d1).await.unwrap_err()
    );

    // 3. Ikkinchi UPDATE muvaffaqiyatsiz: birinchisi (qurilmani band qilish) ham bekor bo'ladi.
    println!(
        "takror buyurtma: {}",
        repo.assign_order(o1, d2).await.unwrap_err()
    );
    println!("d2 holati: {}", repo.device_status(d2).await?);

    // 4. Poyga: bir qurilmaga ikki buyurtma bir vaqtda.
    let (r2, r3) = tokio::join!(repo.assign_order(o2, d2), repo.assign_order(o3, d2));
    let oks = [&r2, &r3].iter().filter(|r| r.is_ok()).count();
    let busy = [&r2, &r3]
        .iter()
        .filter(|r| matches!(r, Err(RepoError::DeviceUnavailable(_))))
        .count();
    println!("poyga: {oks} muvaffaqiyat, {busy} DeviceUnavailable");

    // 5. Paketli yozuv va idempotentlik.
    let batch: Vec<Reading> = (1..=5)
        .map(|i| Reading {
            seq: i,
            lat: 41.3 + i as f64 * 0.01,
            lon: 69.2,
        })
        .collect();
    println!(
        "birinchi paket: {} qator",
        repo.insert_readings(d1, &batch).await?
    );
    println!(
        "qayta yuborildi: {} qator",
        repo.insert_readings(d1, &batch).await?
    );
    let more: Vec<Reading> = (4..=8)
        .map(|i| Reading {
            seq: i,
            lat: 41.3 + i as f64 * 0.01,
            lon: 69.2,
        })
        .collect();
    println!(
        "ustma-ust (4..=8): {} qator",
        repo.insert_readings(d1, &more).await?
    );
    Ok(())
}
```

```text
qo'llangan migratsiyalar: 3
takror plate: davlat raqami band: 01A123BC
d1 holati: busy
band qurilma: qurilma #1 band yoki mavjud emas
takror buyurtma: buyurtma #1 biriktirib bo'lmaydi
d2 holati: idle
poyga: 1 muvaffaqiyat, 1 DeviceUnavailable
birinchi paket: 5 qator
qayta yuborildi: 0 qator
ustma-ust (4..=8): 3 qator
```

Natijani o'qing:

- `PlateTaken` `Err(SqlxError::Database(e)) if e.is_unique_violation()` guard'idan keldi: `DatabaseError` trait'i xato turini `kind()` bilan beradi, SQLSTATE kodini qo'lda solishtirish shart emas. Boshqa xatolar `#[from]` bilan `Db` ga o'tadi.
- Poyga bosqichida `tokio::join!` ikki buyurtmani bir qurilmaga bir vaqtda yubordi: bittasi muvaffaqiyatli, ikkinchisi `DeviceUnavailable`. Qaysi biri yutganini aytmadik: bu tartib har yurishda farq qilishi mumkin, kafolat esa "aynan bitta yutuvchi".
- 2-holat (`band qurilma`) va 3-holat (`takror buyurtma`) tranzaksiyaning rollback tomonini ko'rsatadi: uchinchida qurilma #2 tranzaksiya ichida band qilindi, lekin buyurtma biriktirilmagani uchun `idle` holatida qoldi (`d2 holati: idle`).
- `insert_readings` bitta so'rovda butun paketni yozadi: massivlarni `UNNEST` bilan qatorlarga ochadi. Besh alohida `INSERT` o'rniga bitta tarmoq so'rovi ketadi (telemetriyada bu katta farq). `ON CONFLICT (device_id, seq) DO NOTHING` takror yuborilgan paketni xavfsiz qiladi: qurilma tarmoq xatosidan keyin paketni qayta jo'natsa, ikkinchi marta 0 qator qo'shiladi va qisman ustma-ust paketda faqat yangi qatorlar (4..=8 dan 3 tasi) qo'shiladi. Bu idempotentlik: bir xil amalni takrorlash natijani o'zgartirmaydi.

Ikkita nozik joy. Birinchisi, `query!` ga massiv parametrni `&seqs` (`&Vec<i64>`) shaklida berdik, SQL tomonda esa `$2::bigint[]` tip kastlashi kerak: makro massiv tipini shundan oladi. Ikkinchisi, `query_scalar!("... RETURNING id")` `i64` qaytardi (ID `NOT NULL` ustun), aggregat bo'lsa `Option` bo'lardi (79-dars).

### Tranzaksiya chegaralari

Tranzaksiya faqat bazada bajariladigan, bir-biriga bog'liq o'zgarishlarni o'rasin. `.await` thread'ni bo'shatsa ham, tranzaksiya ichida ulanish va PostgreSQL qulflari band qoladi. Shuning uchun tranzaksiya ichida tashqi HTTP chaqiruv, uzoq hisob-kitob yoki foydalanuvchi javobini kutish xavfli: pool tugab qoladi va kutayotgan so'rovlar to'planadi. Tashqi chaqiruvlar tranzaksiyadan oldin yoki keyin bajariladi, ikkala dunyoni bog'lash kerak bo'lsa, "outbox" naqshi (hodisani shu tranzaksiya ichida jadvalga yozib, alohida ishchi jo'natadi) ishlatiladi.

Ichma-ich chaqiruvlar uchun `tx.begin()` savepoint ochadi (sqlx PostgreSQL'da `SAVEPOINT _sqlx_savepoint_N` yuboradi): ichki qismni alohida bekor qilib, tashqi tranzaksiyani saqlab qolish mumkin. Bu kamdan-kam kerak bo'ladi.

## Misol: o'rtada uzilgan yozuv

Topshiriqdagi starter kod ikkita UPDATE'ni `pool` orqali ketma-ket bajaradi, ular alohida ulanishlarda va alohida commit'larda ishlaydi. O'rtada xato bo'lganda chiqish quyidagicha (lokal ishga tushirilgan):

```text
o'rtada uzilish: encountered unexpected or invalid data: o'rtada uzilish (sinov)
uzilishdan keyin: buyurtma=done, qurilma=busy
muvaffaqiyatli: buyurtma=done, qurilma=idle
```

`uzilishdan keyin: buyurtma=done, qurilma=busy`: nomuvofiq holat. Yechim (tranzaksiya) bilan:

```text
o'rtada uzilish: encountered unexpected or invalid data: o'rtada uzilish (sinov)
uzilishdan keyin: buyurtma=assigned, qurilma=busy
muvaffaqiyatli: buyurtma=done, qurilma=idle
```

Endi xato bo'lganda `buyurtma=assigned, qurilma=busy`: ikkalasi ham eski holatda, muvaffaqiyatli yo'lda ikkalasi yangilangan. Farq faqat `pool.begin()`, `&mut *tx` va `commit()`.

## Qachon qo'llamaslik kerak

- **Bitta so'rovli amal uchun tranzaksiya.** Bitta `INSERT` yoki `UPDATE` o'zi atomik. `begin`/`commit` ortiqcha ikki tarmoq aylanishi qo'shadi.
- **Uzoq tranzaksiya.** Ichida HTTP chaqiruv, `sleep`, foydalanuvchi kutish yoki katta hisob: qulflar va ulanish band, pool tugaydi. Tranzaksiya millisekundlar bilan o'lchansin.
- **Hammasiga `SERIALIZABLE`.** U ko'p holatni soddalashtiradi, lekin ziddiyatda tranzaksiyani qayta urinishni talab qiladi va ish tezligini tushiradi. Ko'p hollarda shartli UPDATE yoki `FOR UPDATE` yetadi.
- **Servis ishga tushganda avtomatik migratsiya, ko'p nusxali va "rolling" deploy'da.** Eski nusxalar hali ishlab turganda sxema o'zgaradi. Buzuvchi o'zgarishlar (ustunni o'chirish, nomini o'zgartirish) bir deploy'da bo'lmasin: avval yangi ustun qo'shiladi (expand), kod o'tkaziladi, keyin eskisi olib tashlanadi (contract). Katta jadvalda ba'zi `ALTER TABLE` buyruqlari uzoq qulflaydi: ularni alohida ish sifatida, ish soatidan tashqarida bajaring.
- **Qo'llangan migratsiyani tahrirlash.** Checksum buni to'xtatadi; `ignore_missing` va qo'lda `_sqlx_migrations` ni tuzatish favqulodda choralar, odat emas.
- **Har jadvalga trait'li "umumiy repository".** `Repository<T>` bilan `find`, `save`, `delete` kabi umumiy interfeys SQL farqlarini yashiradi va oxirida hech qaysi biznes amalni ifodalamaydi. Domen amallari (`assign_order`) bo'yicha metodlar yozing.
- **`ON CONFLICT DO NOTHING` ni xatoni yashirish uchun ishlatish.** Takror qatorlarni jimgina tashlash idempotentlikka xizmat qiladi, lekin noto'g'ri qiymatli takror ham yo'qoladi. Sanash (`rows_affected`) va qayd qilish foydali.

## Boshqa tillar bilan: Node.js va Go

Node.js'da knex yoki Prisma'da `trx` ni har so'rovga qo'lda uzatasiz (`knex('orders').transacting(trx)`); unutilgan so'rov tranzaksiyadan tashqarida ishlaydi va xato bo'lmaydi. Rust'da ham `&mut *tx` va `pool`ni aralashtirish mumkin, lekin tip sizga qaysi biri qo'llanayotganini aniq ko'rsatadi va `commit` dan keyingi so'rov kompilyatsiya xatosi. Migratsiyalar Node'da odatda JS/TS fayllar (knex) yoki Prisma'ning o'z formati; sqlx'da oddiy SQL va u binary ichiga joylanadi.

Go'da `tx, err := db.BeginTx(ctx, nil); defer tx.Rollback()` idiomasi bor: `Rollback` commit'dan keyin zararsiz xato qaytaradi. Bu qo'lda yoziladigan intizom; sqlx'da `Drop` shuni avtomatik qiladi. Go'da migratsiya uchun goose va golang-migrate keng tarqalgan; sqlx migrator shu g'oyaga yaqin, farqi kompilyatsiyaga joylash va checksum.

## Xulosa

- `pool.begin()` tranzaksiya beradi; so'rovlar `&mut *tx` bilan bajariladi; `commit(self)` uni iste'mol qiladi, `Drop` commit bo'lmagan tranzaksiyani bekor qiladi (rollback navbatga qo'yiladi).
- Poygani tekshiruv-so'ng-yozish bilan emas, shartli `UPDATE ... WHERE status = 'idle'` va `rows_affected()` bilan yoping; murakkabroq holatda `SELECT ... FOR UPDATE`.
- Migratsiyalar `NNNN_nom.sql` fayllari, `migrate!` ularni binary'ga joylaydi, `_sqlx_migrations` checksum saqlaydi; qo'llangan migratsiyani tahrirlash `VersionMismatch` beradi, o'zgarishni yangi migratsiyada qiling.
- Paketli yozuv (`UNNEST`) va `ON CONFLICT DO NOTHING` telemetriya uchun tezlik va idempotentlik beradi.
- Repository SQL va sqlx xatolarini bir joyga yig'adi va ularni domen xatolariga (`PlateTaken`, `DeviceUnavailable`) aylantiradi; HTTP javobiga aylantirish keyingi qatlamning ishi.
- Tranzaksiya qisqa bo'lsin: ichida tashqi HTTP chaqiruv yo'q; kerak bo'lsa outbox. Bitta so'rovli amal uchun tranzaksiya kerak emas.
