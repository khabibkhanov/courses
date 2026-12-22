---
n: 90
slug: sharding
title: "Sharding: Citus va postgres_fdw"
summary: "Bitta serverga sig'maydigan yozuv yuklamasi va hajm uchun ma'lumotni bir necha serverga bo'lish (sharding). Shard kaliti, hash va range bo'lish, so'rovni yo'naltirish va cross-shard so'rovlar. postgres_fdw: foreign server, user mapping, IMPORT FOREIGN SCHEMA, pushdown, EXPLAIN VERBOSE, 2PC yo'qligi. Citus g'oyasi: coordinator va worker, distributed va reference jadvallar, co-location. Laboratoriyada hash-partition'ni shard modeli sifatida ishlatamiz."
duration: 60
sources:
  - id: citus
    note: "Citus g'oyasi umumiy ko'rinishda: coordinator va worker'lar, distributed va reference jadvallar, co-location. Offline tekshirib bo'lmadi: funksiya nomlari va cheklovlar Citus hujjatidan tasdiqlanishi kerak, darsda faqat umumiy tavsif berilgan"
  - id: pg-fdw
    note: "postgres-fdw.sgml: foreign server va user mapping, IMPORT FOREIGN SCHEMA, opsiyalar (use_remote_estimate, fetch_size, async_capable, parallel_commit), remote tranzaksiya REPEATABLE READ va 2PC qo'llab-quvvatlanmasligi, join/WHERE/UPDATE pushdown, EXPLAIN VERBOSE; ddl.sgml'dagi foreign table partition haqidagi eslatma"
  - id: ddia
    note: "Partitioning, shard kaliti, hotspot va rebalancing, so'rovni yo'naltirish haqidagi taqsimlangan tizimlar g'oyalari fon sifatida; PostgreSQL xulq-atvori hujjat va laboratoriya bilan tekshirilgan"
quiz:
  - q: "Mijozlar (tenant) bo'yicha sharding qilingan tizimda so'rovda tenant_id bor. So'rov qanday bajariladi?"
    options:
      - "So'rov hamma shard'ga yuboriladi va natijalar router'da birlashtirib qaytariladi"
      - "Shard kaliti ma'lum, shuning uchun so'rov bitta shard'ga yo'naltiriladi"
      - "So'rov rad etiladi, chunki shard kaliti bo'yicha filtrlash butunlay taqiqlangan"
      - "So'rov coordinator'ning o'zida bajarilib, shard'lar o'qilmaydi"
    answer: 1
    explain: "Shard kaliti (tenant_id) shard'ni belgilaydi. Kalit so'rovda bo'lsa router bitta shard'ni tanlaydi. Kalitsiz so'rov (fan-out) hamma shard'ga yuboriladi. Laboratoriyada hash-partition bilan shu farqni EXPLAIN'da ko'ramiz."
  - q: "postgres_fdw orqali ikki foreign server'ga yozuvchi lokal tranzaksiya COMMIT qilinadi. Hujjat bo'yicha nima kafolatlanadi?"
    options:
      - "Ikki fazali commit ishlaydi: ikkala server o'zgarishni atomik commit qiladi"
      - "Bitta serverda xato chiqsa, ikkinchisidagi commit avtomatik qaytariladi"
      - "Remote commit'lar ketma-ket bajariladi, 2PC yo'q: yarim commit mumkin"
      - "Faqat birinchi server commit qiladi, ikkinchisi esa rad etiladi"
    answer: 2
    explain: "Hujjat ochiq aytadi: postgres_fdw remote tranzaksiyani two-phase commit uchun tayyorlashni qo'llab-quvvatlamaydi. Remote tranzaksiyalar lokal commit/abort paytida tugatiladi. Agar bitta remote commit qilib, ikkinchisida xato bo'lsa, ma'lumot nomuvofiq qolishi mumkin. Cross-shard atomiklik uchun ilova yoki boshqa mexanizm kerak."
  - q: "Quyidagi qaysi holat sharding uchun yomon shard kaliti?"
    options:
      - "tenant_id: so'rovlarning ko'pi bitta mijozga tegishli"
      - "user_id: ko'p so'rov bitta foydalanuvchi bo'yicha"
      - "created_date: eng yangi sana"
      - "UUID: hash bilan tekis taqsimlanadi, lekin hech qaysi so'rov kalit bo'yicha emas"
    answer: 2
    explain: "Vaqt bo'yicha range shard'da hamma yangi yozuv bitta (oxirgi) shard'ga tushadi: hotspot. Yaxshi kalit tekis taqsimlaydi va so'rovlarda tez-tez uchraydi. UUID tekis taqsimlaydi, lekin kalit bo'yicha so'rov bo'lmasa har so'rov fan-out bo'ladi; bu ham yomon, lekin vaqt kaliti kabi yozuvni bitta joyga to'plamaydi."
  - q: "Citus kabi tizimda reference jadval nima?"
    options:
      - "Hamma node'da to'liq nusxasi bor jadval: join lokal bajariladi"
      - "Faqat coordinator'da saqlanadigan va join'da ishlatilmaydigan jadval"
      - "Hash bo'yicha shard'larga bo'lingan, join'ning asosiy katta jadvali"
      - "Eski qatorlar ko'chiriladigan, faqat o'qiladigan arxiv jadvali"
    answer: 0
    explain: "Reference jadval hamma worker'ga to'liq nusxalanadi, shuning uchun u distributed jadval bilan join qilinganda shard'lar orasida ma'lumot almashinuvi kerak emas. Bu Citus'ning umumiy g'oyasi; aniq amalga oshirish tafsilotlari Citus hujjatida."
  - q: "postgres_fdw'da foreign table ustida WHERE shartli SELECT bajariladi. Remote server nima oladi?"
    options:
      - "To'liq jadval so'rovini: WHERE sharti doim lokal serverda qo'llanadi"
      - "Shartni ham, agar u built-in va IMMUTABLE elementlardan iborat bo'lsa"
      - "Har qanday shartni, jumladan VOLATILE funksiyalarni ham o'zgarishsiz oladi"
      - "SELECT emas, butun jadvalni ko'chiruvchi COPY buyrug'ini oladi"
    answer: 1
    explain: "postgres_fdw xavfsiz deb hisoblangan shartlarni (built-in turlar, immutable operator va funksiyalar) remote serverga yuboradi. Qolgan filtr lokal bajariladi va ko'proq qator tarmoq orqali keladi. Haqiqiy remote so'rovni EXPLAIN VERBOSE'dagi Remote SQL ko'rsatadi."
  - q: "Hash bo'yicha 4 shard'ga bo'lingan jadvalga yangi 5-shard qo'shish kerak. Asosiy qiyinchilik nima?"
    options:
      - "Qiyinchilik yo'q: yangi shard bo'sh qo'shiladi, eski qatorlar joyida topiladi"
      - "PostgreSQL qatorlarni o'zi qayta taqsimlaydi, faqat yozuv sekinlashadi"
      - "Qatorlar joyida qoladi, faqat indekslarni qayta qurish kerak"
      - "Modulus o'zgarsa ko'p qatorning shard'i o'zgaradi: resharding kerak"
    answer: 3
    explain: "Oddiy hash modulus sxemasida shard soni o'zgarsa qatorlarning katta qismi boshqa shard'ga tushadi. Shuning uchun resharding qimmat va rejalashtirilishi kerak; ko'pgina tizimlar boshidan ko'proq mantiqiy shard yaratib ularni node'lar orasida ko'chiradi (rebalancing)."
task:
  title: "Shard taqsimoti hisoboti"
  prompt: |
    Starter 4 ta hash-partition'ga (shard) bo'lingan `acct` jadvalini va 40 ta tenant'ning ma'lumotini yaratadi. `shard_stats` view'i hozir faqat shard nomi va qator sonini beradi, qolgan ustunlar o'rniga qo'yilgan. View'ni to'g'rilang: har shard uchun bitta qator va ustunlar:

    - `shard` (text): shard nomi (`tableoid::regclass`);
    - `row_count`: shard'dagi qatorlar soni;
    - `tenant_count`: shard'dagi turli `tenant_id` soni;
    - `pct`: shard'ning umumiy qatorlar ichidagi ulushi foizda, bir o'nlik xonagacha yaxlitlangan (`round(..., 1)`);
    - `status`: `hot`, agar `row_count` o'rtacha `row_count`ning 1.25 baravaridan katta; `cold`, agar 0.75 baravaridan kichik; aks holda `ok`.
  lang: sql
  starter: |
    create table acct (
      tenant_id int not null,
      id int not null,
      balance numeric,
      primary key (tenant_id, id)
    ) partition by hash (tenant_id);
    create table acct_s0 partition of acct for values with (modulus 4, remainder 0);
    create table acct_s1 partition of acct for values with (modulus 4, remainder 1);
    create table acct_s2 partition of acct for values with (modulus 4, remainder 2);
    create table acct_s3 partition of acct for values with (modulus 4, remainder 3);
    insert into acct select t, g, 0 from generate_series(1, 40) t, generate_series(1, 50) g;

    create view shard_stats as
    select tableoid::regclass::text as shard,
           count(*) as row_count,
           0::bigint as tenant_count,
           0::numeric as pct,
           'ok' as status
    from acct
    group by 1;

    select * from shard_stats order by shard;
  solution: |
    create table acct (
      tenant_id int not null,
      id int not null,
      balance numeric,
      primary key (tenant_id, id)
    ) partition by hash (tenant_id);
    create table acct_s0 partition of acct for values with (modulus 4, remainder 0);
    create table acct_s1 partition of acct for values with (modulus 4, remainder 1);
    create table acct_s2 partition of acct for values with (modulus 4, remainder 2);
    create table acct_s3 partition of acct for values with (modulus 4, remainder 3);
    insert into acct select t, g, 0 from generate_series(1, 40) t, generate_series(1, 50) g;

    create view shard_stats as
    with s as (
      select tableoid::regclass::text as shard,
             count(*) as row_count,
             count(distinct tenant_id) as tenant_count
      from acct
      group by 1
    )
    select shard,
           row_count,
           tenant_count,
           round(100.0 * row_count / sum(row_count) over (), 1) as pct,
           case
             when row_count > 1.25 * avg(row_count) over () then 'hot'
             when row_count < 0.75 * avg(row_count) over () then 'cold'
             else 'ok'
           end as status
    from s;

    select * from shard_stats order by shard;
  solutionNotes: |
    - `tableoid::regclass` qator qaysi shard'da ekanini beradi; hash-partition'da bu qatorning kalit hash'idan kelib chiqadi, shuning uchun qiymat deterministik (shu sababli tenant'lar shard'larga 10, 13, 7 va 10 tadan tushadi).
    - Oyna funksiyalari (`sum(...) over ()`, `avg(...) over ()`) alohida CTE'siz umumiy qiymatni beradi. Ulush `100.0 * row_count / sum(row_count) over ()` bilan hisoblanadi: `100.0` butun bo'lishni oldini oladi.
    - Hash taqsimot tekis bo'lishi shart emas: tenant'lar soni oz bo'lganda shard'lar orasida sezilarli farq chiqadi (650 va 350 qator). Real tizimda kattaligi turlicha tenant bitta shard'ni "issiq" qilishi mumkin.
    - Chegaralar (1.25 va 0.75) bu yerda shartli: real tizimda siz tanlagan nisbat monitoring ogohlantirishiga aylanadi.
  checklist:
    - "view to'rtta shard uchun to'rtta qator beradi"
    - "tenant_count turli tenant_id sonini hisoblaydi"
    - "pct umumiy yig'indiga nisbatan va bir o'nlik xonagacha"
    - "status o'rtacha qiymatga nisbatan 1.25 va 0.75 chegaralari bilan"
---

## Muammo

Hamma narsa qilindi: indekslar to'g'rilandi, so'rovlar tuzatildi, replikalar o'qishni olib ketdi (82-85 darslar), katta jadval partition qilindi (88-dars). Lekin yozuv yuklamasi bitta primary'ning diskiga yoki CPU'siga sig'maydi, yoki ma'lumot bitta serverga sig'maydi. Replikatsiya yozuvni masshtablamaydi: har replika hamma yozuvni takrorlaydi. Partitioning bitta serverda ma'lumotni bo'ladi, ammo yuklama baribir bitta mashinaga tushadi.

Qolgan yo'l: ma'lumotni bir necha mustaqil serverga bo'lish. Bu **sharding**: har server ("shard") ma'lumotning bir qismini saqlaydi va faqat shu qismga yozuvni qabul qiladi. Narxi katta: so'rovlar, tranzaksiyalar va sxema o'zgarishlari endi bir necha server o'rtasida bo'ladi. Bu dars sharding g'oyasini, PostgreSQL'ning ichki vositasi `postgres_fdw` ni va Citus kabi tayyor yechim g'oyasini ko'rib chiqadi.

## Asosiy g'oya

Sharding uchta savolga javob beradi.

1. **Shard kaliti qaysi?** Qator qaysi serverda ekanini belgilaydigan ustun (masalan, `tenant_id`). Kalit yaxshi bo'lishi uchun ma'lumotni tekis taqsimlashi va so'rovlarda tez-tez uchrashi kerak: kalit so'rovda bo'lsa so'rov bitta shard'ga boradi, bo'lmasa hamma shard'ga (fan-out).
2. **Qanday bo'lish?** Hash (kalit hash'i bo'yicha tekis), range (diapazonlar) yoki ro'yxat. Hash tekis taqsimlaydi, lekin diapazon so'rovlari hamma shard'ga tegadi; range diapazon so'rovlariga qulay, lekin vaqt kabi o'sib boruvchi kalitda hotspot yaratadi: hamma yangi yozuv oxirgi shard'ga tushadi.
3. **So'rovni kim yo'naltiradi?** Ilovaning o'zi, proksi, yoki koordinator node (Citus kabi). Bu **request routing**: kalit ma'lum bo'lsa so'rov bitta shard'ga boradi.

```mermaid
flowchart TD
    C["Mijoz so'rovi"] --> R["Router / coordinator"]
    R -->|"tenant_id = 7"| S3["shard 3"]
    R -.->|"kalit yo'q: fan-out"| S0["shard 0"]
    R -.-> S1["shard 1"]
    R -.-> S2["shard 2"]
    R -.-> S3
```

Sharding'ning asosiy qiyinchiliklari: cross-shard so'rovlar (bir nechta shard'dagi join va agregatlar sekin va murakkab), cross-shard tranzaksiyalar (atomiklik uchun ikki fazali commit kabi mexanizm kerak), sxema o'zgarishlari (hamma shard'da bajarilishi kerak) va resharding (shard soni o'zgarsa ma'lumot ko'chadi). Shuning uchun avval oddiyroq yechimlar (indeks, replika, partitioning, kuchliroq server) tugatilishi kerak.

## Chuqurroq: postgres_fdw va Citus g'oyasi

### Foreign data wrapper

PostgreSQL SQL/MED standarti bo'yicha **foreign data wrapper** (FDW) orqali boshqa manbadagi ma'lumotni oddiy jadval sifatida ko'rsatadi. `postgres_fdw` kengaytmasi boshqa PostgreSQL serveridagi jadvalga murojaat qiladi. Sozlash ketma-ketligi hujjatda:

```sql
create extension postgres_fdw;

create server shard1
  foreign data wrapper postgres_fdw
  options (host '10.0.0.11', port '5432', dbname 'shop');

create user mapping for app_user
  server shard1
  options (user 'app_user', password 'secret');

-- bitta jadvalni qo'lda yoki sxemani butunlay import qilish
import foreign schema public limit to (orders)
  from server shard1 into remote_shard1;
```

Bu `create extension`, `create server`, `create user mapping` va `import foreign schema` ning hujjatdagi shakli. Laboratoriyada `postgres_fdw` o'rnatilmagan, lekin FDW obyektlari (wrapper, server, foreign table) katalogda yaratiladi; quyida shuni ko'ramiz.

### Pushdown va EXPLAIN VERBOSE

Foreign table'ga so'rov berilganda `postgres_fdw` mumkin bo'lgan ishni remote serverga yuboradi: `WHERE` shartlari (agar ular built-in turlar, `IMMUTABLE` operator va funksiyalardan iborat bo'lsa), bir xil server'dagi foreign table'lar orasidagi join (agar samaraliroq deb hisoblasa), `UPDATE` va `DELETE` (ayrim shartlar bilan). Haqiqiy yuborilgan so'rovni `EXPLAIN VERBOSE` ko'rsatadi (`Remote SQL`). Yuborib bo'lmaydigan shart lokal bajariladi va tarmoq orqali ko'proq qator keladi: bu shardlangan so'rovlarda sekinlikning eng keng tarqalgan sababi.

Rejalashtirish ham muhim. `use_remote_estimate` o'chiq bo'lsa `postgres_fdw` qator soni va narxni lokal hisoblaydi va unga `fdw_startup_cost` va `fdw_tuple_cost` qo'shadi. Hujjat ogohlantiradi: lokal statistika remote jadvalning nusxasi bo'lmasa bu baho aniq bo'lmasligi mumkin; foreign table'ga `ANALYZE` ishga tushirish statistikani yangilaydi. Noto'g'ri baho remote'ga ketma-ket ko'p kichik so'rov yuborish yoki ortiqcha qatorlarni tortib kelishga olib keladi. Katta natijalar `fetch_size` bilan bo'lib-bo'lib olinadi.

Muhim opsiyalar: `use_remote_estimate` (default `false`: remote'dan statistikani so'ramaydi, lokal taxminga tayanadi), `fetch_size` (har fetch'da olinadigan qatorlar, default 100), `async_capable` (default `false`: foreign scan'larni parallel bajarish `Append` ostida), `parallel_commit` va `parallel_abort` (default `false`). Hujjatga ko'ra `async_capable` Append tarkibidagi foreign shard'larni bir vaqtda so'rashga imkon beradi: aynan shu ssenariy foreign table partition'lari uchun foydali.

### Tranzaksiya chegaralari

`postgres_fdw` remote serverda lokal tranzaksiyaga mos tranzaksiya ochadi va lokal commit yoki abort paytida uni tugatadi. Remote tranzaksiya `REPEATABLE READ` darajasida ishlaydi (lokal `SERIALIZABLE` bo'lsa `SERIALIZABLE`), shuning uchun bir tranzaksiyadagi ketma-ket so'rovlar remote'dan bir xil snapshot ko'radi. Va eng muhimi: hujjat aniq aytadi, `postgres_fdw` remote tranzaksiyani two-phase commit uchun tayyorlashni qo'llab-quvvatlamaydi. Ya'ni ikki shard'ga yozuvchi tranzaksiya commit paytida birinchi shard'da commit bo'lib, ikkinchisida xato bo'lsa yarim natijaga olib kelishi mumkin. Cross-shard atomiklik kerak bo'lsa buni ilova (saga, outbox) yoki boshqa tizim hal qilishi kerak.

### Foreign table'lar partition sifatida

Foreign table partitioned jadvalning partition'i bo'lishi mumkin: shunda har partition boshqa serverdagi jadval. Bu qo'lda sharding: parent jadval pruning bilan kerakli shard'ni tanlaydi (88-dars). Hujjat ogohlantiradi: foreign table tarkibi partition qoidasiga mosligi foydalanuvchi zimmasida, server buni tekshirmaydi (89-dars). Bundan tashqari, unique indeks parent'da foreign partition bilan ishlamaydi, ya'ni global unique'lik kafolati yo'q. `use_scram_passthrough` opsiyasi ishlatilsa, hujjatga ko'ra hamma host'larda foydalanuvchi uchun bir xil SCRAM secret bo'lishi kerak. Bu yondashuv oddiy, lekin 2PC yo'qligi va rebalancing vositalarining yo'qligi uni katta tizim uchun cheklaydi.

### Cross-shard so'rovlar

Kalitsiz so'rov hamma shard'ga yuboriladi va natijalar bitta joyda birlashtiriladi. Oddiy agregat (`count`, `sum`) shard'larda qisman hisoblanib, markazda yig'iladi: bu qo'shimcha ish, lekin parallel bajariladi va kutilgan narx hisoblanadi. Murakkabroq hollar og'riqli: har xil kalit bo'yicha bo'lingan ikki katta jadvalni join qilish ma'lumotni tarmoq orqali ko'chirishni talab qiladi; global tartiblash va `LIMIT` hamma shard'dan natija olishni kerak qiladi; global unique cheklov yoki ketma-ketlik (`sequence`) bitta joyda bo'lmagani uchun ID'larni boshqacha (masalan, UUID yoki shard prefiksi bilan) yaratish kerak. Shu sababli sharding'ni loyihalashda so'rovlarning katta qismi bitta kalitga tegishli bo'lishini ta'minlash eng muhim ish.

### Citus g'oyasi

Citus PostgreSQL'ni kengaytma sifatida taqsimlangan tizimga aylantiradi. Quyidagi tavsif umumiy g'oya; aniq funksiya nomlari, cheklovlar va versiya xususiyatlari bu darsda offline tekshirilmagan va Citus hujjatidan tasdiqlanishi kerak.

- **Coordinator** va **worker** node'lar. Ilova coordinator'ga ulanadi; ma'lumot worker'larda shard'lar sifatida saqlanadi.
- **Distributed jadval**: shard kaliti bo'yicha hash qilib shard'larga bo'lingan jadval. Kalit bo'yicha so'rov bitta shard'ga yo'naltiriladi, kalitsiz so'rov parallel hamma worker'ga boradi va natijalar coordinator'da birlashtiriladi.
- **Reference jadval**: hamma node'da to'liq nusxasi bor kichik jadval (mamlakatlar, valyutalar). Distributed jadval bilan join lokal bajariladi.
- **Co-location**: bir xil kalit bo'yicha bo'lingan jadvallar (masalan, `tenant_id` bo'yicha `orders` va `order_items`) bir node'da saqlanadi, shuning uchun kalit bo'yicha join tarmoqsiz bajariladi. Multi-tenant ilovalar uchun asosiy foyda shu.
- **Rebalancing**: shard'larni node'lar orasida ko'chirish (yangi worker qo'shilganda).

Citus plain PostgreSQL emas: bu kengaytma va uning o'z cheklovlari bor (qaysi SQL funksiyalari va DDL taqsimlanganda ishlaydi). Shuning uchun tanlashdan oldin sizning so'rovlaringiz uning modeliga mosligini tekshiring.

## Misol: hash-partition shard modeli sifatida

Haqiqiy sharding ko'p server talab qiladi, lekin uning mantig'ini bitta serverda hash-partition bilan ko'rsatish mumkin: har partition bitta shard rolini o'ynaydi. Kalit `tenant_id`, to'rt shard.

```pg run
create table acct (
  tenant_id int not null,
  id int not null,
  balance numeric,
  primary key (tenant_id, id)
) partition by hash (tenant_id);
create table acct_s0 partition of acct for values with (modulus 4, remainder 0);
create table acct_s1 partition of acct for values with (modulus 4, remainder 1);
create table acct_s2 partition of acct for values with (modulus 4, remainder 2);
create table acct_s3 partition of acct for values with (modulus 4, remainder 3);

insert into acct select t, g, 0 from generate_series(1, 40) t, generate_series(1, 50) g;
analyze acct;

select tableoid::regclass as shard, count(*) as rows, count(distinct tenant_id) as tenants
from acct group by 1 order by 1;

explain (costs off) select * from acct where tenant_id = 7;
explain (costs off) select * from acct where id = 7;
select tableoid::regclass as shard from acct where tenant_id = 7 limit 1;
```

```text
 shard   | rows | tenants
---------+------+---------
 acct_s0 | 500  | 10
 acct_s1 | 650  | 13
 acct_s2 | 350  | 7
 acct_s3 | 500  | 10
(4 rows)

Bitmap Heap Scan on acct_s3 acct
  Recheck Cond: (tenant_id = 7)
  ->  Bitmap Index Scan on acct_s3_pkey
        Index Cond: (tenant_id = 7)

Append
  ->  Seq Scan on acct_s0 acct_1
        Filter: (id = 7)
  ->  Seq Scan on acct_s1 acct_2
        Filter: (id = 7)
  ->  Seq Scan on acct_s2 acct_3
        Filter: (id = 7)
  ->  Seq Scan on acct_s3 acct_4
        Filter: (id = 7)

 shard
---------
 acct_s3
(1 row)
```

40 tenant'dan har biri butunlay bitta shard'da (kalit hash'i shard'ni belgilaydi), lekin shard'lar teng emas: 500, 650, 350, 500 qator. Hash tekis taqsimlaydi, ammo tenant'lar soni oz bo'lsa farq paydo bo'ladi. Birinchi EXPLAIN kalit bilan: faqat `acct_s3` skanerlanadi. Ikkinchisi kalitsiz: `Append` hamma to'rt shard'ni o'qiydi, ya'ni fan-out. Haqiqiy shardlangan tizimda bu har shard'ga alohida tarmoq so'rovi bo'ladi. Oxirgi so'rov tenant 7 qaysi shard'da ekanini ko'rsatadi: router aynan shuni hisoblaydi.

Endi FDW qismi. `postgres_fdw` bu laboratoriyada yo'q, lekin generic wrapper bilan obyektlar zanjirini yaratib, nima yetishmasligini ko'rish mumkin.

```pg run
create foreign data wrapper w;
create server s foreign data wrapper w;
create foreign table ft (id int, name text) server s;
select * from ft;
```

```text
ERROR: foreign-data wrapper "w" has no handler
```

Foreign table yaratildi, lekin wrapper'da `handler` funksiyasi yo'q, shuning uchun so'rov xato beradi. Handler remote bilan gaplashadigan kodni beradi: `postgres_fdw` aynan shuni qiladi. Obyektlar esa katalogda turadi.

```pg run
create foreign data wrapper w;
create server s foreign data wrapper w;
create foreign table ft (id int, name text) server s options (schema_name 'public', table_name 'remote_t');

select srvname, srvoptions from pg_foreign_server;
select ftrelid::regclass as foreign_table, ftoptions from pg_foreign_table;
select fdwname from pg_foreign_data_wrapper;
```

```text
 srvname | srvoptions
---------+------------
 s       | NULL
(1 row)

 foreign_table | ftoptions
---------------+------------------------------------------
 ft            | {schema_name=public,table_name=remote_t}
(1 row)

 fdwname
---------
 w
(1 row)
```

Jadvalga `schema_name` va `table_name` kabi opsiyalar katalogda saqlanadi: `postgres_fdw` ularni remote so'rov yasashda ishlatadi. Endi mashq.

### Mashq: shard taqsimoti hisoboti

Starter bir xil `acct` jadvalini yaratadi va `shard_stats` view'ini beradi. View hozir faqat shard nomi va qator sonini to'g'ri beradi. Qolgan ustunlarni yozing: tenant soni, ulush va holat.

```pg run
create table acct (
  tenant_id int not null,
  id int not null,
  balance numeric,
  primary key (tenant_id, id)
) partition by hash (tenant_id);
create table acct_s0 partition of acct for values with (modulus 4, remainder 0);
create table acct_s1 partition of acct for values with (modulus 4, remainder 1);
create table acct_s2 partition of acct for values with (modulus 4, remainder 2);
create table acct_s3 partition of acct for values with (modulus 4, remainder 3);
insert into acct select t, g, 0 from generate_series(1, 40) t, generate_series(1, 50) g;

create view shard_stats as
select tableoid::regclass::text as shard,
       count(*) as row_count,
       0::bigint as tenant_count,
       0::numeric as pct,
       'ok' as status
from acct
group by 1;

select * from shard_stats order by shard;
```

```pg test
select 'to''rtta shard' as test,
       (select count(*) from shard_stats) = 4 as ok;
select 'tenant_count: 10, 13, 7, 10' as test,
       (select string_agg(tenant_count::text, ',' order by shard) from shard_stats) = '10,13,7,10' as ok;
select 'pct: 25.0, 32.5, 17.5, 25.0' as test,
       (select string_agg(pct::text, ',' order by shard) from shard_stats) = '25.0,32.5,17.5,25.0' as ok;
select 'acct_s1 issiq' as test,
       (select status = 'hot' from shard_stats where shard = 'acct_s1') as ok;
select 'acct_s2 sovuq, qolganlari ok' as test,
       (select status = 'cold' from shard_stats where shard = 'acct_s2') and
       (select bool_and(status = 'ok') from shard_stats where shard in ('acct_s0', 'acct_s3')) as ok;
```

## Qachon qo'llamaslik kerak

- Sharding oxirgi chora. Agar yuklama indeks, kesh, replika yoki kuchliroq server bilan hal bo'lsa, sharding murakkablikni keraksiz qo'shadi.
- Ilovangiz ko'p cross-shard join, global unique cheklov yoki ko'p-shard tranzaksiyalarga tayansa, sharding og'riqli: `postgres_fdw` ikki fazali commit bermaydi, shuning uchun atomiklik ilovaga o'tadi.
- Mos shard kaliti topilmasa (so'rovlar turli ustunlar bo'yicha ketsa) har so'rov fan-out bo'ladi va foyda yo'qoladi.
- `postgres_fdw` bilan qo'lda sharding kichik tajriba uchun yaxshi, lekin rebalancing, kengaytirish, monitoring va tranzaksiya masalalarini o'zingiz hal qilasiz. Katta tizimda tayyor yechim (Citus kabi) yoki boshqa arxitektura ko'rib chiqiladi.
- Jamoada taqsimlangan tizimlarni boshqarish tajribasi bo'lmasa, sharding operatsion yukni keskin oshiradi: har shard uchun zaxira, monitoring, yangilash va nosozlikni qayta tiklash alohida ish bo'ladi.
- Kichik ma'lumot hajmi uchun (bitta serverga sig'adigan) sharding foydasiz: partitioning va replikalar yetarli.

## Production'da

- Shard kalitini ehtiyotkorlik bilan tanlang: uni keyin o'zgartirish butun ma'lumotni qayta taqsimlashni talab qiladi. Multi-tenant tizimda odatda `tenant_id`.
- Boshidan ko'proq mantiqiy shard yarating (node'lardan ko'ra), toki node qo'shilganda shard'larni qayta hisoblamay ko'chirish mumkin bo'lsin.
- Shard'lar orasidagi og'irlikni monitoring qiling (mashqdagi hisobot kabi): bitta katta tenant bitta shard'ni "issiq" qiladi va alohida ko'chirish kerak bo'ladi.
- `postgres_fdw` ishlatilsa: `EXPLAIN VERBOSE` bilan `Remote SQL` ni tekshiring, filtr yuborilayotganini tasdiqlang; `use_remote_estimate`, `fetch_size`, `async_capable` ni o'lchab sozlang; ulanishlar sonini (`max_connections` har shard'da) hisobga oling.
- Cross-shard yozuvlar uchun atomiklikni oldindan loyihalang: idempotent operatsiyalar, outbox, qayta urinish. Remote tranzaksiyalar 2PC siz commit bo'lishini hisobga oling.
- Har shard o'zi PostgreSQL klasteri bo'lgani uchun uni alohida zaxiralang va HA bilan himoyalang (82-87 darslar): sharding mavjudlikni oshirmaydi, balki nosozlik nuqtalari sonini ko'paytiradi.
- Sxema o'zgarishlarini hamma shard'da bir xil qo'llash jarayonini avtomatlashtiring.

## Xulosa

- Sharding ma'lumotni bir necha mustaqil serverga bo'ladi; replikatsiya o'qishni, sharding yozuvni va hajmni masshtablaydi, lekin murakkablik katta.
- Shard kaliti hamma narsani belgilaydi: u tekis taqsimlashi va so'rovlarda uchrashi kerak; kalitli so'rov bitta shard'ga boradi, kalitsiz so'rov fan-out bo'ladi.
- `postgres_fdw` boshqa serverdagi jadvalni foreign table qiladi va filtr, join, UPDATE'ni remote'ga yuboradi (`EXPLAIN VERBOSE`), lekin ikki fazali commit'ni qo'llab-quvvatlamaydi.
- Citus kabi tizimlar coordinator, worker, distributed, reference jadvallar va co-location bilan shu g'oyalarni tayyor qiladi; aniq xususiyatlar o'z hujjatidan tekshiriladi.
- Hash shard'lar tekis taqsimlamasligi mumkin: shard'lar og'irligini monitoring qiling; shard soni o'zgarsa resharding qimmat.
