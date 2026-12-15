---
n: 92
slug: tuning
title: "Konfiguratsiya tuning: xotira, WAL, planner va autovacuum"
summary: "Tuning parametrlar ro'yxatini ko'chirish emas, signal -> mexanizm -> parametr zanjiri: 91-darsdagi signal qaysi mexanizmga ishora qilsa, shu mexanizmning parametri o'zgaradi. Xotira (shared_buffers, work_mem va uning ko'paytirgichlari, effective_cache_size faqat planner uchun), WAL va checkpoint (max_wal_size, checkpoint_timeout), planner (random_page_cost, effective_io_concurrency, jit 19 da default off), autovacuum (threshold formulasi, per-table storage parametrlari), timeout'lar va rol bo'yicha sozlamalar. Laboratoriyada default'lar pg_settings dan o'qiladi, random_page_cost rejani almashtirishi va ALTER ROLE SET SET ROLE da ishlamasligi ko'rsatiladi."
duration: 55
sources:
  - id: pg-resources
    note: "Resource Consumption: shared_buffers default 128MB va dedicated server uchun 25% boshlang'ich qiymat (40% dan oshishi kam foyda), work_mem default 4MB va hash_mem_multiplier bilan ko'paytiriladi, maintenance_work_mem, effective_io_concurrency default 16, autovacuum_worker_slots va cost-based vacuum delay parametrlari"
  - id: pg-wal-config
    note: "WAL Configuration: max_wal_size (default 1GB, yumshoq chegara), checkpoint_timeout, checkpoint_completion_target 0.9 va ularning tiklash vaqtiga ta'siri; Server Configuration (config.sgml) dagi wal_buffers (-1 = shared_buffers ning 1/32 qismi, 64kB dan 16MB gacha) va autovacuum parametrlari"
  - id: pg-query-config
    note: "Query Planning: random_page_cost default 4.0 va uni pasaytirish indeks skanlarini afzal qilishi, effective_cache_size default 4GB va u faqat baholash uchun ishlatilishi, default_statistics_target, jit default off (19 release notes bilan tasdiqlangan)"
quiz:
  - q: "Jamoa OOM'dan keyin ham tavsiya o'qib, work_mem ni 4MB dan 64MB ga oshirdi, max_connections = 200. Bir hafta o'tib server yana xotira tugashi bilan o'ldi. Eng aniq izoh qaysi?"
    options:
      - "64MB juda katta, 32MB ga tushirilsa muammo hal bo'ladi"
      - "work_mem faqat sort uchun, hash join uchun maintenance_work_mem ishlatiladi"
      - "work_mem serverning umumiy chegarasi, 64MB hammasiga bo'linadi va OOM bo'lishi mumkin emas"
      - "work_mem har sort yoki hash operatsiyasi va har backend uchun alohida chegara (hash uchun hash_mem_multiplier bilan ko'paytiriladi); murakkab so'rov bir nechta operatsiya ishlatadi va 200 ta sessiya parallel ishlasa, jami ulush bir necha yuz foizdan oshishi mumkin"
    answer: 3
    explain: "work_mem umumiy limit emas, har operatsiya uchun. Hash operatsiyalar work_mem * hash_mem_multiplier (default 2.0) gacha oladi, parallel worker'lar esa o'z ulushlarini oladi. Shuning uchun xavfsiz yo'l: global qiymatni kichik tutib, kerakli rol yoki tranzaksiya uchun SET LOCAL qilish. Faqat kamaytirish muammoning sababini (ulanishlar soni, so'rovlar tuzilishi) hal qilmaydi."
  - q: "effective_cache_size ni 4GB dan 32GB ga oshirdingiz. Bu serverning xotira sarfiga qanday ta'sir qiladi?"
    options:
      - "Hech qanday: u shared memory ajratmaydi va OS keshni zaxiralamaydi, faqat planner indeks skanining narxini baholashda disk kesh hajmini taxmin qiladi; yuqori qiymat indeks skanini ko'proq tanlatadi"
      - "PostgreSQL shared memory'ni 32GB gacha oshiradi"
      - "OS page cache 32GB ga majburlanadi"
      - "Server restart talab qiladi va undan keyin buffer'lar 32GB bo'ladi"
    answer: 0
    explain: "effective_cache_size faqat baholash parametri: ajratilgan xotira emas, planner uchun taxmin. Contexti user, ya'ni sessiyada o'zgartirib EXPLAIN bilan sinash mumkin. Haqiqiy keshni shared_buffers (restart bilan) va OS belgilaydi."
  - q: "ALTER ROLE app_reports SET work_mem = '64MB' bajarildi. Ilova superuser bilan ulanib, SET ROLE app_reports qildi va SHOW work_mem 4MB chiqardi. Nega?"
    options:
      - "ALTER ROLE faqat reload'dan keyin ishlaydi"
      - "Rol bo'yicha sozlamalar faqat shu rol bilan login qilinganda qo'llanadi; SET ROLE ularni qayta ishlamaydi"
      - "work_mem rol darajasida sozlanmaydi, faqat baza darajasida"
      - "SET ROLE sessiya parametrlarini avtomatik tiklaydi"
    answer: 1
    explain: "Hujjatga ko'ra rol sozlamalari login paytida qo'llanadi, SET ROLE va SET SESSION AUTHORIZATION ularni o'tkazmaydi. Pooler orqali ishlaganda bu muhim: ulanish boshqa rol bilan ochilgan bo'lsa, ALTER ROLE SET ishlamaydi (93-darsda). Laboratoriyada aynan shu 4MB ko'rinadi."
  - q: "random_page_cost ni 4.0 dan 1.1 ga tushirganda EXPLAIN Bitmap Heap Scan o'rniga Index Scan ko'rsatdi va cost kamaydi. Bundan nima xulosa to'g'ri?"
    options:
      - "Index Scan endi albatta tezroq ishlaydi"
      - "Planner xatosi tuzatildi, eski reja noto'g'ri edi"
      - "Planner Index Scan ni arzonroq baholadi, chunki tasodifiy sahifa o'qish narxi kamaydi; real tezlikni EXPLAIN ANALYZE bilan o'lchash kerak, qiymat esa saqlash turi va keshlanishga mos bo'lishi kerak"
      - "Statistika yangilandi, shuning uchun reja o'zgardi"
    answer: 2
    explain: "Cost - model, vaqt emas. random_page_cost o'zgarsa, reja tanlovi o'zgaradi, lekin tezlik haqiqiy ma'lumot va keshga bog'liq. Hujjat qiymatni saqlash turiga qarab tanlashni aytadi: ma'lumot to'liq keshda yoki tez SSD bo'lsa pasaytirish asosli. Tekshirish - EXPLAIN ANALYZE va 52-dars."
  - q: "10 million qatorli jadvalda autovacuum default sozlamalar bilan (threshold 50, scale factor 0.2) qachon ishga tushadi va nima qilish mumkin?"
    options:
      - "Qariyb 2 million o'lik tuple yig'ilganda (50 + 0.2 * 10 million); jadval uchun scale factor ni ALTER TABLE ... SET (autovacuum_vacuum_scale_factor = 0.01) bilan kamaytirish mumkin, bu reload talab qilmaydi"
      - "Har 50 qator o'zgarganda; hech narsa qilish shart emas"
      - "Faqat 100 million tuple yig'ilganda"
      - "Faqat qo'lda VACUUM bajarilganda"
    answer: 0
    explain: "Formula: min(autovacuum_vacuum_max_threshold, threshold + scale_factor * reltuples). 10 million qator uchun 2000050 (max_threshold 100 million dan kichik). Katta jadvalda bu juda ko'p dead tuple, shuning uchun storage parametr bilan jadvalga xos qiymat berish odatiy. Laboratoriyadagi mashq aynan shu formulani hisoblaydi."
  - q: "Production'da pg_stat_checkpointer.num_requested ulushi doim yuqori va WAL yozish tezligi katta. Qaysi o'zgarish birinchi navbatda mantiqli va nimaga olib keladi?"
    options:
      - "checkpoint_timeout ni 5 sekundga tushirish: checkpoint'lar tez-tez bo'lib I/O silliqlashadi"
      - "fsync ni o'chirish: checkpoint kutilmaydi"
      - "max_wal_size ni oshirish (reload yetadi): checkpoint'lar WAL hajmi bilan emas, vaqt bilan boshlanadi; narxi - crash'dan keyin tiklash uzoqroq davom etishi"
      - "shared_buffers ni kamaytirish: shunda checkpoint kam sahifa yozadi"
    answer: 2
    explain: "Requested checkpoint'lar WAL max_wal_size ga yaqinlashganda boshlanadi. Chegarani ko'tarish ularni timeout'ga o'tkazadi, lekin hujjatga ko'ra tiklash vaqti ortadi. checkpoint_timeout ni kamaytirish checkpoint'larni ko'paytiradi va full page image'lar hisobiga WAL hajmini oshiradi. fsync ni o'chirish ma'lumot yo'qotish xavfi (77-darsda). shared_buffers ni kamaytirish asosiy sababni hal qilmaydi."
task:
  title: "Autovacuum trigger hisoblagichi"
  prompt: |
    Boshlang'ich kod `events` (100 000 qator) va `lookup` (1 000 qator) jadvallarini yaratadi va `vacuum_trigger` view'sini beradi: u autovacuum jadvalda necha yangilangan yoki o'chirilgan qatordan keyin ishga tushishini hisoblaydi. Hozir view faqat global sozlamalarga qaraydi.

    Vazifa:

    1. `events` uchun faqat shu jadvalga `autovacuum_vacuum_scale_factor = 0.01` storage parametrini bering (global sozlamani o'zgartirmang, `lookup` ga tegmang).
    2. `vacuum_trigger` view'sini jadvalning o'z `reloptions` qiymatini hisobga oladigan qiling: `autovacuum_vacuum_scale_factor` jadvalda berilgan bo'lsa shu, aks holda global; threshold global. Ustunlar: `relname` (text), `vacuum_trigger` (bigint): `threshold + scale_factor * reltuples`.

    Tekshiruv: `events` uchun 1050, `lookup` uchun 250 qaytishi kerak.
  lang: sql
  starter: |
    create table events (id bigint primary key, device_id int not null, payload text);
    insert into events select g, g % 2000, 'x' from generate_series(1, 100000) g;
    create table lookup (code int primary key, name text);
    insert into lookup select g, 'n' || g from generate_series(1, 1000) g;
    vacuum events;
    vacuum lookup;

    create view vacuum_trigger as
    select c.relname::text as relname,
           (current_setting('autovacuum_vacuum_threshold')::float8
            + current_setting('autovacuum_vacuum_scale_factor')::float8 * c.reltuples)::bigint as vacuum_trigger
    from pg_class c
    where c.relname in ('events', 'lookup');

    select * from vacuum_trigger order by 1;
  solution: |
    create table events (id bigint primary key, device_id int not null, payload text);
    insert into events select g, g % 2000, 'x' from generate_series(1, 100000) g;
    create table lookup (code int primary key, name text);
    insert into lookup select g, 'n' || g from generate_series(1, 1000) g;
    vacuum events;
    vacuum lookup;

    alter table events set (autovacuum_vacuum_scale_factor = 0.01);

    create view vacuum_trigger as
    select c.relname::text as relname,
           (current_setting('autovacuum_vacuum_threshold')::float8
            + coalesce(
                (select split_part(o, '=', 2)::float8
                 from unnest(c.reloptions) o
                 where o like 'autovacuum_vacuum_scale_factor=%'),
                current_setting('autovacuum_vacuum_scale_factor')::float8
              ) * c.reltuples)::bigint as vacuum_trigger
    from pg_class c
    where c.relname in ('events', 'lookup');

    select * from vacuum_trigger order by 1;
  solutionNotes: |
    - Formula: `threshold + scale_factor * reltuples`. `events` uchun 50 + 0.01 * 100000 = 1050, `lookup` uchun 50 + 0.2 * 1000 = 250. (yuqoridan `autovacuum_vacuum_max_threshold` ham cheklaydi, lekin bu jadvallarda u ahamiyatsiz.)
    - `ALTER TABLE ... SET (autovacuum_vacuum_scale_factor = ...)` qiymatni `pg_class.reloptions` ga yozadi va faqat shu jadvalga ta'sir qiladi; server reload talab qilmaydi.
    - `reloptions` `text[]` massivi, elementlari `nom=qiymat` ko'rinishida. `unnest` va `split_part` bilan kerakli parametr olinadi, bo'lmasa `coalesce` global qiymatga o'tadi.
    - `reltuples` `ANALYZE` yoki `VACUUM` yozgan qiymat: autovacuum ham shu qiymatga tayanadi. Starterda `VACUUM` ishlatilgan, chunki u jadvalni to'liq o'qib aniq son yozadi, `ANALYZE` esa tanlama bilan baholaydi.
  checklist:
    - "events jadvalida autovacuum_vacuum_scale_factor = 0.01 reloptions ichida"
    - "lookup jadvalida reloptions yo'q va global sozlama o'zgarmagan"
    - "view reloptions ni hisobga oladi, qiymatlar qo'lda yozilmagan"
    - "events uchun vacuum_trigger 1050, lookup uchun 250"
---

## Muammo

Jamoa internetdan "optimal postgresql.conf" topib ko'chirdi: `shared_buffers` serverning yarmi, `work_mem = 256MB`, `random_page_cost = 1`, `checkpoint_timeout = 30s`. Bir hafta yaxshi ishladi, keyin kechasi hisobot paytida server xotira tugashi bilan o'ldi, `EXPLAIN` esa indekssiz so'rovlarda ham Index Scan ko'rsata boshladi. Bunday konfiguratsiyaning yagona muammosi uning mexanizmsizligi: har qiymat qaysi muammoni hal qilishi, qanday kontekstda o'zgarishi va nimani yomonlashtirishi aytilmagan.

Bu dars boshqacha yondashadi. 91-darsdagi signal qaysi mexanizmga ishora qilsa, shu mexanizmning parametri o'zgaradi. Parametrning default qiymati hujjatdan olinadi, o'zgartirishning narxi aytiladi.

## Asosiy g'oya

Tuning to'rt blokdan iborat. Har blokning o'z signali bor.

| Blok | Qachon qarash kerak | Asosiy parametrlar |
|---|---|---|
| Xotira | disk'ga to'kilish (`temp_files`), kesh o'tkazib yuborish | `shared_buffers`, `work_mem`, `hash_mem_multiplier`, `maintenance_work_mem`, `effective_cache_size` |
| WAL va checkpoint | `num_requested` ulushi katta, I/O cho'qqilari | `max_wal_size`, `checkpoint_timeout`, `checkpoint_completion_target`, `wal_compression` |
| Planner | reja kutilganidan boshqa | `random_page_cost`, `effective_io_concurrency`, `default_statistics_target`, `jit` |
| Autovacuum | `n_dead_tup` o'sadi, bloat | `autovacuum_*_scale_factor`, `autovacuum_vacuum_cost_*`, `autovacuum_max_workers` |

Tartib qoidasi: bitta o'zgartirish, o'lchash, keyin keyingisi. Qiymatni qanday o'zgartirish mumkinligini `pg_settings.context` aytadi (7-darsda): `postmaster` restart talab qiladi (`shared_buffers`, `max_connections`, `wal_buffers`, `max_locks_per_transaction`), `sighup` reload yetadi (`max_wal_size`, `checkpoint_timeout`, `autovacuum_*`), `user` sessiya yoki tranzaksiya ichida `SET` qilinadi (`work_mem`, `random_page_cost`, `effective_cache_size`). Restart talab qiluvchi o'zgartirish rejalashtiriladi, sessiya darajasidagisi esa avval bitta so'rovda sinaladi.

## Chuqurroq: har blokdagi mexanizm va narx

### Xotira

`shared_buffers` default 128MB. Hujjat dedicated server va 1GB dan ko'p RAM uchun boshlang'ich qiymat sifatida RAM ning 25% ini beradi va 40% dan oshiq qiymat kamdan-kam foydali ekanini aytadi: PostgreSQL OS keshiga tayanadi (15-darsda ikki marta keshlash). Katta `shared_buffers` odatda `max_wal_size` ni ham oshirishni talab qiladi, chunki ko'p iflos sahifa yig'iladi.

`work_mem` (default 4MB) umumiy chegara emas. U har sort yoki hash operatsiyasi uchun alohida. Hash operatsiyalar `work_mem * hash_mem_multiplier` gacha oladi (multiplier default 2.0), murakkab so'rov esa bir nechta operatsiyani bir vaqtda ishlatadi, parallel so'rovda har worker o'z ulushini oladi. Xavfli yuqori chegarani shunday baholash mumkin: `ulanishlar * operatsiyalar * work_mem * multiplier`. Shuning uchun amaliy naqsh: global qiymat kichik, hisobot roli yoki tranzaksiya uchun `SET LOCAL work_mem` (59-darsda spill belgilari).

`effective_cache_size` (default 4GB) hech narsa ajratmaydi: planner uchun taxmin. Katta qiymat indeks skanini ko'proq tanlatadi. U `user` contextida, shuning uchun sessiyada o'zgartirib rejani solishtirsa bo'ladi. `maintenance_work_mem` (default 64MB) `VACUUM`, `CREATE INDEX` kabi buyruqlar uchun; autovacuum alohida `autovacuum_work_mem` (default -1, ya'ni `maintenance_work_mem`) ishlatadi.

Hisob misoli, default'lar bilan: `max_connections` 100, `work_mem` 4MB, `hash_mem_multiplier` 2.0. Agar har ulanish bitta hash operatsiyasini ishlatsa, eng yomon holat 100 * 4MB * 2 = 800MB, bitta sort bilan esa 400MB. Hech qaysi backend aslida bu chegaraga yetmasligi mumkin, lekin chegaraning o'zi hisobga olinishi kerak: `work_mem` ni 64MB ga ko'tarsangiz, xuddi shu hisob 12.8GB ga yetadi. Shu sababli avval ulanishlar sonini pool bilan cheklab (93-dars), keyin `work_mem` ni sozlash to'g'ri tartib. Qo'shimcha: `temp_buffers` (default 8MB) har backend'ning vaqtinchalik jadvallari uchun lokal bufer, `huge_pages` (default try) katta `shared_buffers` da sahifa jadvali narxini kamaytiradi.

### WAL va checkpoint

`max_wal_size` (default 1GB) avtomatik checkpoint'lar orasida WAL o'sishining yumshoq chegarasi. Checkpoint'lar `checkpoint_timeout` (default 5 daqiqa) bilan, yoki WAL chegaraga yaqinlashganda boshlanadi. Hujjat chegarani oshirish tiklash vaqtini uzaytirishini aytadi: shuning uchun savol "qancha yuqori", emas, "crash'dan keyingi tiklash vaqti qanchaga yarashadi" (75-76-darslar). `checkpoint_completion_target` default 0.9: checkpoint yozuvlarini intervalning 90% ida yoyadi; kamaytirish tavsiya etilmaydi, chunki yozuvlar qisqa vaqtga to'planadi. `wal_buffers` -1 bo'lsa `shared_buffers` ning 1/32 qismi, 64kB dan kam emas va bitta WAL segmentidan katta emas; avtomatik tanlov odatda yetadi.

### Planner

`random_page_cost` default 4.0, `seq_page_cost` 1.0. Hujjat sababini yozadi: tasodifiy o'qish sekvensialdan ancha qimmat, lekin indeks o'qishlarining ko'pi keshda deb taxmin qilinib, 4.0 olingan. Qiymatni pasaytirish indeks skanlarini afzal qiladi; ma'lumot to'liq keshda yoki tez SSD'da bo'lsa bu asosli. Qiymat tablespace bo'yicha alohida ham berilishi mumkin. `effective_io_concurrency` PostgreSQL 19 da default 16 (bitta sessiya bir vaqtda boshlashga urinadigan asinxron I/O so'rovlari soni; 0 ularni o'chiradi). `default_statistics_target` (default 100) ustun statistikasi aniqligini oshiradi, `ANALYZE` narxini ham (53-darsda). `jit` PostgreSQL 19 da default off: release notes sababini aytadi, costing ishonchsiz bo'lib chiqqan; ko'p katta analitik so'rovli saytlar uni o'zi yoqishi kerak (63-darsda).

### Autovacuum

Autovacuum jadvalni `threshold + scale_factor * reltuples` dan ko'p o'lik tuple yig'ilganda tozalaydi (default 50 va 0.2, 31-darsda); bu qiymat `autovacuum_vacuum_max_threshold` (default 100000000) bilan ham cheklanadi (PostgreSQL 18 dan beri). Katta jadvalda 0.2 juda ko'p, shuning uchun jadvalga xos qiymat beriladi: `ALTER TABLE ... SET (autovacuum_vacuum_scale_factor = 0.01)`. Tezlikni cost-based delay boshqaradi: `autovacuum_vacuum_cost_delay` default 2 ms, `autovacuum_vacuum_cost_limit` -1 (ya'ni `vacuum_cost_limit`). Worker'lar soni `autovacuum_max_workers` (default 3); 19 da bu parametr `sighup` contextida va worker uyalari `autovacuum_worker_slots` (default 16, faqat restart bilan) dan olinadi, shuning uchun slot sonidan ortiq `max_workers` ta'sir qilmaydi. Cost limit worker'lar orasida bo'linadi: worker qo'shish umumiy tezlikni oshirmaydi (35-darsda). Parallel VACUUM'da 19 dan boshlab leader va worker'lar cost chegarasini bo'lishadi, shuning uchun bunday VACUUM oldingi versiyalarga nisbatan sekinroq ishlashi mumkin.

### Timeout'lar va rol bo'yicha sozlamalar

Default'da `statement_timeout`, `lock_timeout` va `idle_in_transaction_session_timeout` 0 (o'chiq). Ular ilova uchun himoya chegarasi: uzoq so'rov, lock navbati va ochiq qolgan tranzaksiya. Hammasini global qo'yish o'rniga rol yoki baza bo'yicha qo'yiladi: `ALTER ROLE ... SET ...` va `ALTER DATABASE ... SET ...` `pg_db_role_setting` katalogiga yoziladi. Muhim nozik joy: rol sozlamalari faqat login paytida qo'llanadi, `SET ROLE` ularni qayta ishlamaydi.

## Misol: default'lar, reja va rol sozlamalari

Avval laboratoriya serveridagi qiymatlar: `setting`, `unit` va `boot_val` (default) ustunlari.

```pg run
select name, setting, unit, context, boot_val
from pg_settings
where name in ('shared_buffers', 'work_mem', 'hash_mem_multiplier', 'effective_cache_size',
               'max_wal_size', 'checkpoint_timeout', 'random_page_cost', 'effective_io_concurrency',
               'jit', 'autovacuum_vacuum_scale_factor', 'autovacuum_max_workers', 'wal_buffers')
order by context, name;
```

```text
 name                           | setting | unit | context    | boot_val
--------------------------------+---------+------+------------+----------
 shared_buffers                 | 16384   | 8kB  | postmaster | 16384
 wal_buffers                    | 512     | 8kB  | postmaster | -1
 autovacuum_max_workers         | 3       | NULL | sighup     | 3
 autovacuum_vacuum_scale_factor | 0.2     | NULL | sighup     | 0.2
 checkpoint_timeout             | 300     | s    | sighup     | 300
 max_wal_size                   | 1024    | MB   | sighup     | 1024
 effective_cache_size           | 524288  | 8kB  | user       | 524288
 effective_io_concurrency       | 16      | NULL | user       | 16
 hash_mem_multiplier            | 2       | NULL | user       | 2
 jit                            | off     | NULL | user       | off
 random_page_cost               | 4       | NULL | user       | 4
 work_mem                       | 4096    | kB   | user       | 4096
(12 rows)
```

`context` ustuni qaysi parametrni qanday o'zgartirishni aytadi: `shared_buffers` va `wal_buffers` `postmaster` (restart), `max_wal_size` va `autovacuum_*` `sighup` (reload), `work_mem`, `random_page_cost`, `effective_cache_size` `user`. `wal_buffers` `setting` = 512 (birligi 8kB, ya'ni 4MB): `boot_val` -1, ya'ni `shared_buffers` (128MB) ning 1/32 qismi. `jit` = off va `effective_io_concurrency` = 16 hujjatdagi 19 default'lariga mos.

Endi `random_page_cost` reja tanloviga qanday ta'sir qilishi. Ma'lumot tasodifiy tartibda joylashgan (indeks korrelyatsiyasi past), shuning uchun planner ko'p sahifani tasodifiy o'qiydi.

```pg run
create table events (id bigint generated always as identity primary key, device_id int not null, payload text);
insert into events (device_id, payload) select (g * 7919) % 2000, repeat('x', 50) from generate_series(1, 25000) g;
create index events_device_idx on events (device_id);
analyze events;

explain select * from events where device_id between 100 and 500;

set random_page_cost = 1.1;
explain select * from events where device_id between 100 and 500;
reset random_page_cost;
```

```text
Bitmap Heap Scan on events  (cost=75.58..435.64 rows=5004 width=63)
  Recheck Cond: ((device_id >= 100) AND (device_id <= 500))
  ->  Bitmap Index Scan on events_device_idx  (cost=0.00..74.33 rows=5004 width=0)
        Index Cond: ((device_id >= 100) AND (device_id <= 500))

Index Scan using events_device_idx on events  (cost=0.29..420.47 rows=5004 width=63)
  Index Cond: ((device_id >= 100) AND (device_id <= 500))
```

Birinchi reja `Bitmap Heap Scan`: cost 435.64 (jadval 25 000 qator, `ANALYZE` hammasini o'qiydi, shuning uchun natija har safar bir xil). `random_page_cost = 1.1` da tasodifiy o'qish arzon bo'lgani uchun planner oddiy `Index Scan` ni tanlaydi, uning cost'i 420.47. Cost model hisobi, vaqt emas: real tezlikni `EXPLAIN (ANALYZE, BUFFERS)` bilan o'lchash kerak (51-darsda), qiymatni esa saqlash qatlami va keshlanishga mos qo'yish kerak. `reset` sessiyani default'ga qaytaradi.

Rol bo'yicha sozlamalar va ularning `SET ROLE` bilan munosabati:

```pg run
create role app_reports login;
alter role app_reports set work_mem = '64MB';
alter role app_reports set statement_timeout = '30s';
alter role app_reports in database postgres set random_page_cost = 1.1;

select r.rolname, coalesce(d.datname, '(hamma baza)') as db, s.setconfig
from pg_db_role_setting s
join pg_roles r on r.oid = s.setrole
left join pg_database d on d.oid = s.setdatabase
order by 1, 2;

set role app_reports;
show work_mem;
show statement_timeout;
reset role;
```

```text
 rolname     | db           | setconfig
-------------+--------------+---------------------------------------
 app_reports | (hamma baza) | {work_mem=64MB,statement_timeout=30s}
 app_reports | postgres     | {random_page_cost=1.1}
(2 rows)

 work_mem
----------
 4MB
(1 row)

 statement_timeout
-------------------
 0
(1 row)
```

`pg_db_role_setting` da ikkita qator: rolning hamma bazadagi sozlamalari va `postgres` bazasi uchun alohida `random_page_cost`. Lekin `SET ROLE app_reports` dan keyin `work_mem` hamon 4MB, `statement_timeout` 0: rol sozlamalari faqat shu rol bilan login qilinganda qo'llanadi. Pooler ortida ulanish boshqa rol bilan ochilgan bo'lsa, rol sozlamalari kutilganidek ishlamaydi (93-darsda).

### Mashq: autovacuum trigger hisoblagichi

Starterdagi `vacuum_trigger` view'si faqat global sozlamalarga qaraydi. `events` jadvaliga o'z `autovacuum_vacuum_scale_factor` ini bering va view'ni jadvalning `reloptions` ini hisobga oladigan qiling.

```pg run
create table events (id bigint primary key, device_id int not null, payload text);
insert into events select g, g % 2000, 'x' from generate_series(1, 100000) g;
create table lookup (code int primary key, name text);
insert into lookup select g, 'n' || g from generate_series(1, 1000) g;
vacuum events;
vacuum lookup;

create view vacuum_trigger as
select c.relname::text as relname,
       (current_setting('autovacuum_vacuum_threshold')::float8
        + current_setting('autovacuum_vacuum_scale_factor')::float8 * c.reltuples)::bigint as vacuum_trigger
from pg_class c
where c.relname in ('events', 'lookup');

select * from vacuum_trigger order by 1;
```

```pg test
select 'events jadvalida scale factor 0.01 storage parametri' as test,
       coalesce((select 'autovacuum_vacuum_scale_factor=0.01' = any (reloptions)
                 from pg_class where relname = 'events'), false) as ok;
select 'lookup jadvaliga storage parametr berilmagan' as test,
       (select reloptions is null from pg_class where relname = 'lookup') as ok;
select 'global scale factor 0.2 qolgan' as test,
       current_setting('autovacuum_vacuum_scale_factor')::float8 = 0.2 as ok;
select 'events uchun trigger 1050' as test,
       coalesce((select vacuum_trigger from vacuum_trigger where relname = 'events'), -1) = 1050 as ok;
select 'lookup uchun trigger 250' as test,
       coalesce((select vacuum_trigger from vacuum_trigger where relname = 'lookup'), -1) = 250 as ok;
```

## Qachon qo'llamaslik kerak

Keng tarqalgan noto'g'ri qarorlar:

- Parametrni "zararsiz" deb global o'zgartirish. `work_mem` va `random_page_cost` global qiymati hamma so'rovga tegadi. Birinchisi xotira, ikkinchisi reja tanlovi orqali. Avval sessiyada sinang (`SET LOCAL`), keyin rolga yoki bazaga bering.
- `fsync` yoki `synchronous_commit` ni "tez bo'lsin" uchun o'chirish. Bu tuning emas, ishonchlilikdan voz kechish (77-darsda). Xavfsiz tezlashtirish yo'llari boshqa: group commit, `wal_compression`, `max_wal_size`.
- `shared_buffers` ni RAM ning katta qismiga ko'tarish. Hujjat 40% dan oshiq qiymat kamdan-kam foyda berishini aytadi: ikki marta keshlanish va checkpoint yozuvlari ko'payadi.
- `autovacuum_max_workers` ni ko'paytirib vacuum'ni tezlashtirmoqchi bo'lish. Cost limit hamma worker'lar orasida bo'linadi, shuning uchun umumiy tezlik oshmaydi; kerak bo'lsa `autovacuum_vacuum_cost_limit` yoki jadvalga xos qiymatlarni o'zgartiring.
- `max_connections` ni oshirib ulanish muammosini hal qilish (1-dars): kerakli narsa pooling (93-dars).
- Boshqa joydan ko'chirilgan qiymatlar. Qiymat server RAM, disk turi va yuklamaga bog'liq. 19 da o'zgargan default'lar (`jit` off, `max_locks_per_transaction` 128, `io_workers` o'rniga to'rtta yangi parametr) eski maslahatlarni noto'g'ri qilishi mumkin.

## Production'da

Konfiguratsiyani o'zgartirish jarayoni:

- O'zgartirish oldidan signalni yozib oling (91-dars): bu qaysi view va ustun, qiymati qancha. O'zgartirishdan keyin shu ustunni solishtiring.
- `pg_settings` da `pending_restart` ustuni restart kutayotgan o'zgarishlarni ko'rsatadi; `pg_file_settings` konfiguratsiya faylidagi xatolarni reload'dan oldin topadi (7-darsda).
- Doimiy o'zgartirishlar `postgresql.conf` yoki `ALTER SYSTEM` (u `postgresql.auto.conf` ga yozadi) orqali, reload `pg_reload_conf()` bilan. Rol va baza darajasidagi qiymatlarni `pg_db_role_setting` dan ko'rib turing: kutilmagan `work_mem` ko'pincha shu yerda yashiringan.
- Autovacuum uchun jadvalga xos storage parametrlari `pg_class.reloptions` da. Katta yoki tez o'zgaruvchan jadvallar ro'yxatini yuritib, ularning ostonalarini ko'rib chiqing; 19 da `pg_stat_autovacuum_scores` har jadvalning ball'ini beradi.
- Timeout'larni rol bo'yicha qo'ying: ilova roli uchun `idle_in_transaction_session_timeout` va `lock_timeout`, hisobot roli uchun katta `statement_timeout` va `work_mem`.

## Xulosa

- Tuning signal -> mexanizm -> parametr zanjiri: avval 91-darsdagi ko'rsatkich, keyin ma'lum bir blokdagi parametr.
- `work_mem` har operatsiya va har backend uchun, hash uchun `hash_mem_multiplier` bilan ko'paytiriladi; `effective_cache_size` faqat planner uchun taxmin.
- `max_wal_size` oshirilsa, checkpoint'lar kamayadi, lekin crash'dan keyingi tiklash uzayadi; `random_page_cost` rejani o'zgartiradi, tezlikni `EXPLAIN ANALYZE` ko'rsatadi.
- Autovacuum ostonasi `threshold + scale_factor * reltuples` (`autovacuum_vacuum_max_threshold` bilan yuqoridan cheklangan); katta jadvallar uchun scale factor jadvalga xos qilinadi.
- Rol sozlamalari login paytida qo'llanadi, `SET ROLE` ularni qo'llamaydi; PostgreSQL 19 da `jit` default off.
- Keyingi dars: ulanishlar soni muammosi va PgBouncer.
