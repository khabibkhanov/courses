---
n: 94
slug: nodejs
title: "Node.js va PostgreSQL: pool, tranzaksiyalar, Prisma/Kysely va N+1"
summary: "Node.js ilovasi PostgreSQL bilan node-pg orqali gaplashadi, Prisma va Kysely esa uning ustidagi qatlamlar. Pool (max, idleTimeoutMillis, connectionTimeoutMillis), tranzaksiya bitta client ustida bo'lishi (pool.query bilan BEGIN/COMMIT noto'g'ri), release va ROLLBACK, parametrli so'rov va nomli prepared statement'ning ulanishga bog'liqligi, N+1 muammosi va uning uch yechimi (JOIN, = ANY massiv, ORM include / Kysely jsonArrayFrom). Laboratoriyada aborted tranzaksiya va savepoint, hamda prepared statement hisoblagichlari bilan N+1 ni 20 ta chaqiriq va 1 ta chaqiriq sifatida ko'ramiz."
duration: 55
sources:
  - id: node-pg
    note: "node-postgres hujjati: Pool sozlamalari (max default 10, idleTimeoutMillis default 10000, connectionTimeoutMillis default 0, ya'ni cheksiz kutish), pool.query tranzaksiya uchun yaramasligi, pool.connect va client.release, tranzaksiya namunasi (BEGIN/COMMIT/ROLLBACK bitta client'da), nomli so'rov har ulanishda alohida tayyorlanishi, client konfiguratsiyasidagi statement_timeout va idle_in_transaction_session_timeout (Context7 orqali tekshirilgan)"
  - id: prisma
    note: "Prisma ORM hujjati: include/select bilan relation yuklash, relationLoadStrategy (join yoki query), $transaction va interaktiv tranzaksiyalar; pool sozlamalari Prisma versiyasiga qarab o'zgargan (6 da connection_limit URL parametri, 7 da driver adapter'ning pool'i). Versiyaga bog'liq tafsilotlar hujjatdan tekshirilishi kerak"
  - id: kysely
    note: "Kysely hujjati: db.transaction().execute(async trx => ...) tranzaksiya API'si, joinlar, kysely/helpers/postgres dagi jsonArrayFrom bilan SQL ichida ichma-ich natija; pool va driver pg paketiga topshiriladi"
quiz:
  - q: "Kod `await pool.query('BEGIN')`, so'ng `await pool.query('INSERT ...')`, so'ng `await pool.query('COMMIT')` ni ketma-ket bajaradi. Nima bo'ladi?"
    options:
      - "Hammasi bitta tranzaksiyada: pool buyruqlar ketma-ketligini ushlab turadi"
      - "pool.query har chaqiriqda boshqa client'ni tanlashi mumkin: BEGIN bir ulanishni tranzaksiyada qoldiradi, INSERT esa boshqasida autocommit bo'ladi, COMMIT yana boshqasida o'tadi; atomiklik yo'q, BEGIN qilingan ulanish esa idle in transaction bo'lib osilib qoladi"
      - "PostgreSQL xato qaytaradi, chunki BEGIN pool orqali yuborilmaydi"
      - "Tranzaksiya faqat COMMIT da boshlanadi"
    answer: 1
    explain: "Tranzaksiya bitta server ulanishiga tegishli. node-pg hujjati aytadi: tranzaksiya uchun pool.query ishlatmang, pool.connect() bilan client oling va barcha buyruqlarni shu client'da bajaring. Xatoning ko'rinishi - ba'zan ishlaydi, ba'zan yo'q, shuning uchun sinovda topish qiyin."
  - q: "API'da xato yo'lida client.release() chaqirilmaydigan handler bor. Bir necha xatodan keyin barcha so'rovlar osilib qoladi, log'da xato yo'q. Eng ehtimolli sabab va tuzatish?"
    options:
      - "PostgreSQL max_connections ni oshirish kerak"
      - "Garbage collector client'larni yig'adi, shuning uchun muammo vaqtinchalik"
      - "Node.js event loop to'ldi, thread soni oshirilishi kerak"
      - "Chiqarilmagan client'lar pool'da band qoladi (max default 10); connectionTimeoutMillis default 0, ya'ni cheksiz kutish, shuning uchun yangi so'rovlar xatosiz kutadi. try/finally ichida release va connectionTimeoutMillis qo'yish kerak"
    answer: 3
    explain: "Pool'dan olingan client release qilinmasa, pool ichida band hisoblanadi. max ga yetgach so'rovlar navbatga tushadi va timeout bo'lmasa abadiy kutadi. Shu sababli har pool.connect() uchun finally ichida release, pool'da esa connectionTimeoutMillis kerak. Server tomonida bu ulanishlar idle yoki idle in transaction holatida ko'rinadi."
  - q: "Sahifa 100 ta buyurtmani chiqaradi: avval buyurtmalar ro'yxati (1 so'rov), keyin har buyurtma uchun mijoz nomi (100 so'rov). pg_stat_statements da nimani ko'rasiz va nima qilish kerak?"
    options:
      - "Bir xil mijoz so'rovi (parametrlashtirilgan) calls ≈ 100 marta har sahifada; so'rovlar sonini bittaga tushirish kerak: JOIN yoki id = ANY($1) yoki ORM'ning include / jsonArrayFrom"
      - "Bitta sekin so'rov: indeks qo'shish kerak"
      - "Hech narsa: har so'rov 1 ms bo'lsa N+1 muammo emas"
      - "Server xotirasi yetishmaydi: work_mem ni oshirish kerak"
    answer: 0
    explain: "N+1 - bitta ro'yxat so'rovi va har element uchun qo'shimcha so'rov. Har biri tez bo'lishi mumkin, lekin tarmoq qaytishi, parse/plan va pool'dagi band ulanish N marta ko'payadi. pg_stat_statements da bir xil statement'ning calls soni anomal katta bo'ladi (64-dars). Yechim: ma'lumotni bitta yoki ikki so'rovda olish."
  - q: "`client.query('select * from users where id = $1', [id])` nega SQL injection'dan himoya qiladi?"
    options:
      - "node-pg qiymatdagi apostroflarni qo'lda ekranlaydi (escape), keyin matnga yopishtiradi"
      - "PostgreSQL har qiymatni faqat butun son deb qabul qiladi"
      - "SQL matni va qiymatlar serverga alohida yuboriladi (extended protocol'da Parse va Bind): qiymat hech qachon SQL sifatida tahlil qilinmaydi"
      - "Pool qiymatlarni ro'yxat bilan solishtiradi"
    answer: 2
    explain: "Parametrli so'rov extended protocol xabarlari bilan yuboriladi: Parse SQL matnini, Bind esa qiymatlarni beradi, shuning uchun qiymat matn tarkibiga aralashmaydi (6-dars). Satrlarni qo'lda birlashtirish (`'... ' + id`) esa bu himoyani yo'qotadi. $1 faqat qiymat o'rniga ishlaydi: jadval yoki ustun nomini parametr qilib bo'lmaydi."
  - q: "30 ta Node.js instansi, har birida pool max = 10. PostgreSQL'da max_connections = 100. Deploy paytida xato: sorry, too many clients already. Eng to'g'ri chora?"
    options:
      - "max_connections ni 1000 ga ko'tarish"
      - "Pool'larni max = 100 ga ko'tarish: ulanishlar yetishmaydi, shuning uchun ko'proq kerak"
      - "idleTimeoutMillis ni 0 ga qo'yish"
      - "Ulanish byudjetini hisoblash: instansi soni * max (deploy paytida eski va yangi nusxalar birga) server limitidan kichik bo'lishi kerak; pool max'ni kamaytirish yoki PgBouncer qo'yish (93-dars)"
    answer: 3
    explain: "30 * 10 = 300 server ulanishi mumkin, limit esa 100. Limitni ko'tarish xotira va kontekst almashinuvi narxini oshiradi (1-dars). Pool'ni kattalashtirish muammoni yomonlashtiradi. To'g'ri yo'l: byudjet hisobi, kichik pool va kerak bo'lsa tashqi pooler."
  - q: "Interaktiv tranzaksiya ichida kod to'lov provayderiga HTTP so'rov yuboradi va javobni kutadi (2-3 sekund). pg_stat_activity da shu ulanish idle in transaction. Nima uchun xavfli va qanday tuzatiladi?"
    options:
      - "Tranzaksiya ochiq qolgan vaqt davomida qatorlar qulflangan va snapshot ushlab turilgan (vacuum dead tuple'ni olib tashlay olmaydi); tashqi chaqiriqni tranzaksiyadan tashqariga chiqarish va idle_in_transaction_session_timeout qo'yish kerak"
      - "Xavfsiz: PostgreSQL idle tranzaksiyaga resurs sarflamaydi"
      - "Faqat Prisma'da muammo, node-pg'da yo'q"
      - "Faqat READ COMMITTED da muammo bo'ladi"
    answer: 0
    explain: "Ochiq tranzaksiya qator qulflari va snapshot'ni ushlab turadi: boshqa yozuvchilarni kutdiradi va vacuum'ni to'sadi (28-dars). Tashqi chaqiriqni tranzaksiyadan oldin yoki keyin bajarib, tranzaksiyani qisqa tuting; himoya sifatida idle_in_transaction_session_timeout. Muammo kutubxonaga bog'liq emas."
task:
  title: "N+1 ni bitta so'rovga aylantirish"
  prompt: |
    Boshlang'ich kod `customers` (205 mijoz, oxirgi beshtasining buyurtmasi yo'q) va `orders` jadvallarini hamda `orders_by_customers(ids int[])` funksiyasini yaratadi. Ilova avval har mijoz uchun alohida so'rov yuborardi (N+1); funksiya shu vazifani bitta so'rovda bajarishi kerak, lekin boshlang'ich versiya faqat massivning birinchi elementiga javob beradi.

    Funksiyani to'g'rilang. U `ids` massividagi har mijoz uchun bitta qator qaytarsin:

    - `customer_id` (int);
    - `order_count` (bigint): buyurtmalar soni, buyurtmasi bo'lmagan mijozlarda 0;
    - `total` (bigint): buyurtmalar `amount` yig'indisi, buyurtmasi yo'qlarda 0.

    Funksiya `language sql` bo'lib qolsin (tsikl yo'q, bitta so'rov).
  lang: sql
  starter: |
    create table customers (id int primary key, name text not null);
    create table orders (
      id int primary key,
      customer_id int not null references customers (id),
      amount int not null
    );
    insert into customers select g, 'c' || g from generate_series(1, 205) g;
    insert into orders
    select c * 1000 + k, c, (c + k) % 7 + 1
    from generate_series(1, 200) c, generate_series(1, 20 + c % 5) k;
    create index orders_customer_idx on orders (customer_id);
    vacuum analyze customers;
    vacuum analyze orders;

    create function orders_by_customers(ids int[])
    returns table (customer_id int, order_count bigint, total bigint)
    language sql stable as $$
      select o.customer_id, count(*), sum(o.amount)::bigint
      from orders o
      where o.customer_id = ids[1]
      group by o.customer_id
    $$;

    select * from orders_by_customers(array[1, 2, 3]);
  solution: |
    create table customers (id int primary key, name text not null);
    create table orders (
      id int primary key,
      customer_id int not null references customers (id),
      amount int not null
    );
    insert into customers select g, 'c' || g from generate_series(1, 205) g;
    insert into orders
    select c * 1000 + k, c, (c + k) % 7 + 1
    from generate_series(1, 200) c, generate_series(1, 20 + c % 5) k;
    create index orders_customer_idx on orders (customer_id);
    vacuum analyze customers;
    vacuum analyze orders;

    create function orders_by_customers(ids int[])
    returns table (customer_id int, order_count bigint, total bigint)
    language sql stable as $$
      select c.id, count(o.id), coalesce(sum(o.amount), 0)::bigint
      from unnest(ids) as u(id)
      join customers c on c.id = u.id
      left join orders o on o.customer_id = c.id
      group by c.id
    $$;

    select * from orders_by_customers(array[1, 2, 3]);
  solutionNotes: |
    - `unnest(ids)` massivni qatorlarga ochadi, `customers` bilan `JOIN` mavjud mijozlarni qoldiradi va `LEFT JOIN orders` buyurtmasiz mijozlarni ham saqlaydi. Natija: har id uchun bitta qator.
    - `count(o.id)` NULL larni sanamaydi, shuning uchun buyurtmasiz mijozda 0; `sum` esa NULL qaytaradi, `coalesce(..., 0)` uni 0 ga aylantiradi.
    - Starterdagi `ids[1]` N+1 ning aksi: faqat bitta id. `= any(ids)` yoki `unnest` butun ro'yxatni bitta so'rovda hal qiladi. Ilovada bu `id = ANY($1::int[])` shaklida massiv parametri bilan yuboriladi.
    - Funksiya `language sql` ligicha qoladi: bitta statement, planner uni inline qilishi ham mumkin. PL/pgSQL tsikli yana N+1 ning o'zi bo'lardi, faqat server ichida.
  checklist:
    - "funksiya har id uchun bitta qator qaytaradi (massivning birinchi elementi bilan cheklanmagan)"
    - "buyurtmasiz mijoz uchun order_count va total 0"
    - "yig'indilar jadvaldan to'g'ridan-to'g'ri hisoblangan qiymatlarga teng"
    - "funksiya language sql, tsiklsiz"
---

## Muammo

Mahsulot sahifasi sekinlashdi. APM har so'rovni tez ko'rsatadi (1-2 ms), lekin bir sahifa 101 ta so'rov yuboradi. Boshqa xizmatda deploy paytida `too many clients already` xatosi. Uchinchisida to'lov tranzaksiyasi yarim ishlab qolgan: pul bir hisobdan ketgan, ikkinchisiga tushmagan. Uchala holatning ildizi PostgreSQL emas, ilova va baza o'rtasidagi chegarada: pool qanday sozlangan, tranzaksiya qaysi ulanishda ketadi, ORM nechta so'rov yuboradi.

Bu dars Node.js ilovasi uchun shu chegarani ko'rsatadi: `pg` paketi (node-postgres), uning ustidagi Prisma va Kysely. SQL tomonidagi mexanizmlar (tranzaksiya 17-dars, prepared statement 62-dars, ulanishlar 1 va 93-dars) tayyor, endi ularning ilovada qanday ko'rinishi.

## Asosiy g'oya

### Pool: nima qiladi va qaerda xavfli

`pg.Pool` ulanishlarni kerak bo'lganda yaratadi va qayta ishlatadi. node-postgres hujjatidagi default'lar: `max` 10, `idleTimeoutMillis` 10000 (bo'sh client 10 sekunddan keyin yopiladi), `connectionTimeoutMillis` 0, ya'ni **client uchun navbatda cheksiz kutish**. Oxirgisi eng xavfli default: pool to'lsa so'rovlar xatosiz, jimgina osilib qoladi.

```ts
import { Pool } from "pg";

export const pool = new Pool({
  max: 10,                                  // bu instansning server ulanishlari chegarasi
  idleTimeoutMillis: 10_000,
  connectionTimeoutMillis: 2_000,           // navbatda 2 s dan ortiq kutmaydi
  statement_timeout: 5_000,                 // serverga yuboriladigan himoya chegaralari
  idle_in_transaction_session_timeout: 10_000,
  application_name: "orders-api",           // pg_stat_activity da ilovani ko'rish
});

// idle client'dagi tarmoq yoki backend xatosi shu hodisa orqali keladi
pool.on("error", (err) => console.error("pool idle client xatosi", err));
```

`statement_timeout` va `idle_in_transaction_session_timeout` client konfiguratsiyasi sifatida sessiya sozlamalariga aylanadi (hujjatda keltirilgan). `application_name` esa `pg_stat_activity` da ulanish qaysi servisdan ekanini ko'rsatadi (91-dars).

Ulanish byudjeti formulasi: `instansiyalar * max` server limitidan (zaxirasiz) kichik bo'lishi kerak, deploy paytida eski va yangi nusxa birga ishlashini hisobga olgan holda. 30 instansiya va `max = 10` 300 ulanish, `max_connections` 100 bo'lsa xato muqarrar. Yechim: kichik `max` yoki tashqi pooler (93-dars).

### Tranzaksiya: bitta client, bitta ulanish

Tranzaksiya bitta server ulanishida yashaydi (17-dars). `pool.query` har chaqiriqda bo'sh client tanlaydi, shuning uchun hujjat aytadi: tranzaksiya uchun uni ishlatmang. To'g'ri shakl: `pool.connect()` bilan client oling va barcha buyruqlarni shu client'da bajaring.

```ts
import type { PoolClient } from "pg";

export async function withTransaction<T>(fn: (client: PoolClient) => Promise<T>): Promise<T> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await fn(client);
    await client.query("COMMIT");
    return result;
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();       // har holatda: aks holda pool tugaydi
  }
}

await withTransaction(async (c) => {
  await c.query("update accounts set balance = balance - $1 where id = $2", [100, 1]);
  await c.query("update accounts set balance = balance + $1 where id = $2", [100, 2]);
});
```

Uch qoida: `finally` ichida `release`; xatoda `ROLLBACK`; tranzaksiya ichida tashqi tarmoq chaqiriqlari (HTTP, navbat) yo'q, aks holda ulanish `idle in transaction` bo'lib, qator qulflari va snapshot'ni ushlab turadi (28-dars). `ROLLBACK` ning o'zi ulanish uzilganda xato berishi mumkin: bunday client'ni `client.release(true)` bilan pool'ga qaytarmasdan yo'q qilish kerak.

### Parametrli so'rov va nomli statement

`client.query(text, values)` extended protocol (Parse, Bind, Execute) bilan ishlaydi: SQL matni va qiymatlar alohida yuboriladi, qiymat hech qachon SQL sifatida tahlil qilinmaydi. Shuning uchun parametrli so'rov SQL injection'ga qarshi, string birlashtirish esa yo'q. `$1` faqat qiymat o'rnida ishlaydi: jadval nomi yoki `ORDER BY` ustuni parametr bo'la olmaydi.

Query config'ga `name` berilsa, node-pg uni nomli prepared statement sifatida ishlatadi va hujjatga ko'ra reja **har ulanishda alohida** keshlanadi: client uni faqat birinchi marta Parse qiladi. Bu 62-darsdagi sessiya ichidagi prepared statement. PgBouncer transaction rejimida u ulanish almashganda yo'qoladi (93-dars), shuning uchun pooler ortida nomli so'rovlardan voz kechiladi yoki pooler buni qo'llab-quvvatlashi kerak. Hujjat o'zi ham tavsiya qiladi: ko'p so'rov prepared statement'dan sezilarli yutmaydi, ularni juda murakkab va tez-tez ishlaydigan so'rovlar uchun ishlating.

### N+1: nima va nega yashirin

N+1: bitta ro'yxat so'rovi va ro'yxatning har elementi uchun yana bitta so'rov. Har biri alohida tez, lekin tarmoqdagi qaytish, parse/plan va band ulanish N marta takrorlanadi. ORM'larda u ko'rinmas: tsikl ichida `order.customer` ga murojaat yashirin so'rov yuboradi.

```ts
// N+1: 1 + 100 so'rov
const orders = await pool.query("select id, customer_id from orders where status = $1 limit 100", ["new"]);
for (const o of orders.rows) {
  const c = await pool.query("select name from customers where id = $1", [o.customer_id]);
}

// 2 so'rov: id'lar massivi bitta parametr sifatida
const ids = [...new Set(orders.rows.map((o) => o.customer_id))];
const customers = await pool.query("select id, name from customers where id = any($1::int[])", [ids]);
```

Uch yechim: `JOIN` (bir so'rov), `id = ANY($1)` (ikki so'rov, ilovada birlashtiriladi), ORM'ning relation yuklashi. Prisma'da `findMany({ include: { customer: true } })` hujjatga ko'ra `relationLoadStrategy` bilan boshqariladi: `join` (bazaning joini) yoki `query` (bir nechta so'rov, ilovada birlashtirish). Kysely'da `innerJoin` yoki PostgreSQL uchun `kysely/helpers/postgres` dagi `jsonArrayFrom`: ichma-ich natija SQL ichida yig'iladi va bitta qatorda keladi.

```ts
// Prisma: relation bitta chaqiriqda
const orders = await prisma.order.findMany({
  where: { status: "new" },
  take: 100,
  include: { customer: { select: { name: true } } },
});

// Kysely: bitta join va tipli natija
const rows = await db
  .selectFrom("orders")
  .innerJoin("customers", "customers.id", "orders.customer_id")
  .select(["orders.id", "customers.name"])
  .where("orders.status", "=", "new")
  .limit(100)
  .execute();

// Kysely: tranzaksiya
await db.transaction().execute(async (trx) => {
  await trx.updateTable("accounts").set((eb) => ({ balance: eb("balance", "-", 100) })).where("id", "=", 1).execute();
});
```

Prisma'da pool sozlamasi versiyaga bog'liq: hujjatga ko'ra 6-versiyada `connection_limit` URL parametri, 7-versiyada driver adapter'ning (`pg`) o'z pool'i (`max` default 10). Interaktiv tranzaksiya `prisma.$transaction(async (tx) => ...)` shaklida, uning vaqt chegarasi (`timeout`) bor; keyingi major versiyalarda API o'zgargan, versiyangiz hujjatini tekshiring.

## Chuqurroq: ORM va pooler chegaralari

- ORM so'rovni siz yozmaydigan joyda qo'shimcha ish qiladi. Har o'zgartirishda bitta SQL buyrug'i chiqishi kutiladi, lekin relation yuklash, tranzaksiya ochish va `RETURNING` ni bir necha buyruqqa bo'lishi mumkin. Ko'rish yo'li: server log'ida `log_min_duration_statement = 0` (qisqa vaqtga) yoki `pg_stat_statements` dagi `calls` (64-dars). ORM so'rovlari `application_name` bilan ajratilsa, qaysi servis nechta so'rov yuborishi ko'rinadi.
- ORM'ning "tez" sinov muhitida (kichik jadvallar) N+1 sezilmaydi; production'da jadvallar kattalashib, tarmoq masofasi qo'shilganda ko'rinadi. Sinovda so'rov soni ni tekshiring (test ichida hisoblagich yoki `pg_stat_statements`).
- Prisma va PgBouncer: Prisma hujjatiga ko'ra PgBouncer ortida eski versiyalarda `pgbouncer=true` URL parametri nomli statement'larni o'chirish uchun kerak edi; PgBouncer 1.21.0 va undan yangisida u tavsiya etilmaydi. Versiya birikmasini hujjatdan tekshiring.
- Kysely `pg` ustidagi yupqa qatlam: pool, `release` va xatolar `pg` qoidalariga bo'ysunadi. `db.transaction().execute()` callback'ni tranzaksiyada bajaradi, xatoda rollback qiladi va client'ni qaytaradi: yuqoridagi `withTransaction` ni siz yozmaysiz.
- Retry: serialization failure (`40001`) va deadlock (`40P01`) kodli xatolarni butun tranzaksiyani qaytadan boshlash bilan qayta urinish kerak (23, 67-darslar). Tranzaksiya funksiyasi idempotent bo'lishi shart.

## Misol: aborted tranzaksiya va N+1 hisobi

Birinchi blok: tranzaksiyada xato bo'lgach ulanish "aborted" holatiga o'tadi va `ROLLBACK` gacha hamma buyruqni rad etadi. Shu sababli ilova xatoda `ROLLBACK` qilishi shart; savepoint esa tranzaksiyani qutqaradi.

```pg run
create table users (id int primary key, email text not null unique);
insert into users values (1, 'a@example.com');

begin;
insert into users values (2, 'b@example.com');
insert into users values (1, 'dup@example.com');
select count(*) from users;
rollback;
select count(*) from users;

begin;
insert into users values (2, 'b@example.com');
savepoint s1;
insert into users values (1, 'dup@example.com');
rollback to savepoint s1;
insert into users values (3, 'c@example.com');
commit;
select id from users order by id;
```

```text
ERROR: duplicate key value violates unique constraint "users_pkey"
DETAIL: Key (id)=(1) already exists.

ERROR: current transaction is aborted, commands ignored until end of transaction block

 count
-------
 1
(1 row)

ERROR: duplicate key value violates unique constraint "users_pkey"
DETAIL: Key (id)=(1) already exists.

 id
----
 1
 2
 3
(3 rows)
```

Birinchi tranzaksiyada takroriy `id = 1` unique xatosi beradi. Undan keyin oddiy `select count(*)` ham `current transaction is aborted` xatosini oladi: PostgreSQL tranzaksiyani buzilgan deb belgilab, faqat `ROLLBACK` ni qabul qiladi. `rollback` dan keyin faqat boshlang'ich qator (1) qoladi, `id = 2` ham yo'qoladi. Ikkinchi tranzaksiyada xato `SAVEPOINT s1` ga qaytarildi, shuning uchun tranzaksiya davom etib, 2 va 3 qo'shildi (25-dars: savepoint bilan subtransaction narxi bor, uni tsiklda ishlatmang). node-pg'da bu `client.query` xatosi, keyin `ROLLBACK`.

Ikkinchi blok: N+1 ni PostgreSQL ko'ra oladigan qilish. `pg_prepared_statements` har statement necha marta bajarilganini hisoblaydi (`generic_plans` + `custom_plans`). Bitta mijozni qaytaruvchi statement 20 marta chaqiriladi (N+1), massiv oluvchi statement bir marta.

```pg run
create table customers (id int primary key, name text not null);
create table orders (id int primary key, customer_id int not null references customers (id), amount int not null);
insert into customers select g, 'c' || g from generate_series(1, 200) g;
insert into orders select c * 1000 + k, c, (c + k) % 7 + 1 from generate_series(1, 200) c, generate_series(1, 20 + c % 5) k;
create index orders_customer_idx on orders (customer_id);
vacuum analyze orders;
vacuum analyze customers;

prepare one_customer (int) as select count(*), sum(amount) from orders where customer_id = $1;
prepare many_customers (int[]) as
  select customer_id, count(*), sum(amount) from orders where customer_id = any ($1) group by customer_id;

do $$
declare i int; r record;
begin
  for i in 1..20 loop
    execute format('execute one_customer(%s)', i) into r;
  end loop;
end $$;

do $$
declare r record;
begin
  execute 'execute many_customers(''{1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20}'')' into r;
end $$;

select name, generic_plans + custom_plans as executions from pg_prepared_statements order by name;
```

```text
 name           | executions
----------------+------------
 many_customers | 1
 one_customer   | 20
(2 rows)
```

Bir xil 20 ta mijoz uchun ma'lumot ikki usulda olindi: `one_customer` 20 marta bajarildi, `many_customers` esa bir marta (ikkala usul bir xil ma'lumotni qaytaradi). Laboratoriyada hammasi bitta jarayonda, shuning uchun vaqt farqi sezilmaydi; real tizimda har bajarish tarmoq qaytishi, parse va pool'dagi band ulanishni bildiradi, 20 ta o'rniga 1 ta. `pg_stat_statements` da shu farq `calls` ustunida ko'rinadi.

### Mashq: N+1 ni bitta so'rovga aylantirish

Starterdagi `orders_by_customers` faqat massivning birinchi elementi uchun ishlaydi. Funksiyani butun massiv uchun, buyurtmasiz mijozlarni ham hisobga olib, bitta SQL so'rovi bilan yozing.

```pg run
create table customers (id int primary key, name text not null);
create table orders (
  id int primary key,
  customer_id int not null references customers (id),
  amount int not null
);
insert into customers select g, 'c' || g from generate_series(1, 205) g;
insert into orders
select c * 1000 + k, c, (c + k) % 7 + 1
from generate_series(1, 200) c, generate_series(1, 20 + c % 5) k;
create index orders_customer_idx on orders (customer_id);
vacuum analyze customers;
vacuum analyze orders;

create function orders_by_customers(ids int[])
returns table (customer_id int, order_count bigint, total bigint)
language sql stable as $$
  select o.customer_id, count(*), sum(o.amount)::bigint
  from orders o
  where o.customer_id = ids[1]
  group by o.customer_id
$$;

select * from orders_by_customers(array[1, 2, 3]);
```

```pg test
select 'orders_by_customers(int[]) funksiyasi mavjud' as test,
       to_regprocedure('orders_by_customers(integer[])') is not null as ok;
select 'har id uchun bitta qator qaytadi' as test,
       (select count(*) from orders_by_customers(array[1, 2, 3, 201])) = 4 as ok;
select 'yig''indilar jadvaldan hisoblanganga teng' as test,
       not exists (
         (select customer_id, order_count, total from orders_by_customers(array[1, 2, 3, 150, 200]))
         except
         (select customer_id, count(*), sum(amount) from orders where customer_id in (1, 2, 3, 150, 200) group by customer_id)
       ) and (select count(*) from orders_by_customers(array[1, 2, 3, 150, 200])) = 5 as ok;
select 'buyurtmasiz mijoz uchun 0 va 0' as test,
       exists (select 1 from orders_by_customers(array[205]) where customer_id = 205 and order_count = 0 and total = 0) as ok;
select '20 ta id bitta chaqiriqda 20 qator beradi' as test,
       (select count(*) from orders_by_customers(array(select g from generate_series(1, 20) g))) = 20 as ok;
select 'funksiya language sql' as test,
       (select l.lanname from pg_proc p join pg_language l on l.oid = p.prolang
        where p.proname = 'orders_by_customers') = 'sql' as ok;
```

## Qachon qo'llamaslik kerak

- Pool'ni global singleton emas, har so'rovda yangi `Client` ochish bilan almashtirmang: ulanish ochish (TCP, autentifikatsiya, backend fork) qimmat (1-dars). Serverless muhitda ham pool yoki tashqi pooler ishlatiladi.
- `pool.query` bilan tranzaksiya yozmang. Bu kamdan-kam ishlaydigan xato: sinovda o'tadi, yuklamada buziladi.
- ORM'ni "SQL bilmasdan" ishlatish uchun tanlamang. N+1, ortiqcha ustunlar (`select *`), tranzaksiya chegaralari uning ostida ham mavjud. Murakkab hisobotlar uchun ORM'ning raw SQL yoki Kysely kabi builder'i qulayroq.
- Hamma narsani bitta katta `JOIN` bilan olishga urinmang: bir-ko'p bog'lanishda (buyurtma va uning satrlari) JOIN qatorlarni ko'paytiradi. Bunday holda ikki so'rov (`= ANY`) yoki `jsonArrayFrom` kabi SQL ichida yig'ish yaxshiroq.
- Nomli prepared statement'ni transaction pooler ortida ko'r-ko'rona ishlatmang (93-dars).
- Tranzaksiya ichida tashqi chaqiriq qilmang va katta ma'lumotni bitta tranzaksiyada qayta ishlamang: ommaviy ishlarni bo'laklarga (batch) ajrating (70-dars).

## Production'da

- Ulanishlar: `pg_stat_activity` da `application_name` va `state` bo'yicha guruhlang. `idle in transaction` ko'p bo'lsa, kodda `release` yoki tashqi chaqiriq xatosi. Pool'da `pool.totalCount`, `idleCount`, `waitingCount` ni metrikaga yozing (node-pg pool'ning hisoblagichlari); `waitingCount` o'ssa, pool yetmayapti yoki so'rovlar sekin.
- Byudjet: `instansiyalar * max` + zaxira. Deploy'da eski va yangi nusxa birga ishlashini unutmang.
- Himoya chegaralari: `statement_timeout`, `lock_timeout`, `idle_in_transaction_session_timeout` ni ilova roli yoki client konfiguratsiyasi bilan qo'ying (92-dars); pooler ortida rol sozlamalari server ulanishi ochilganda qo'llanishini yodda tuting.
- N+1 ni topish: `pg_stat_statements` da `calls` eng katta va `mean_exec_time` kichik statement'lar. Kodda esa so'rov soni uchun sinov yozing.
- Retry: serialization failure va deadlock uchun cheklangan, jitter bilan qayta urinish; idempotentlik kaliti bilan yozuvlarni himoyalang.
- Prisma va Kysely versiyalari: pool, tranzaksiya va pooler bilan moslik tafsilotlari versiyadan versiyaga o'zgargan, yangilashdan oldin hujjatdagi ko'chish qo'llanmasini o'qing.

## Xulosa

- `pg.Pool` default'lari: `max` 10, `idleTimeoutMillis` 10000, `connectionTimeoutMillis` 0 (cheksiz kutish). Oxirgisini doim cheklang.
- Tranzaksiya bitta client'da: `pool.connect()`, `BEGIN`, ish, `COMMIT`, xatoda `ROLLBACK`, `finally` ichida `release`. `pool.query` bilan `BEGIN` yozmang.
- Parametrli so'rov SQL va qiymatni alohida yuboradi (injection'dan himoya); nomli statement har ulanishda alohida, pooler ortida ehtiyotkorlik talab qiladi.
- N+1: ro'yxat va har element uchun so'rov. Yechim: `JOIN`, `id = ANY($1)`, ORM'ning `include` (Prisma) yoki `jsonArrayFrom` (Kysely).
- Ochiq tranzaksiya qulf va snapshot'ni ushlaydi: ichida tashqi chaqiriq yo'q, `idle_in_transaction_session_timeout` bor.
- Pool byudjeti: `instansiyalar * max` server limitidan kichik; kerak bo'lsa PgBouncer. Keyingi dars: sxema dizayni, bigint va UUIDv7.
