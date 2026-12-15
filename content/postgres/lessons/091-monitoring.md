---
n: 91
slug: monitoring
title: "Monitoring: pg_stat_* view'lari va asosiy metrikalar"
summary: "PostgreSQL ikki turdagi ko'rsatkich beradi: hozirgi holat (pg_stat_activity, pg_locks) va kumulyativ hisoblagichlar (pg_stat_database, pg_stat_user_tables, pg_stat_io, pg_stat_checkpointer). Hisoblagichlar shared memory'da yig'iladi, view'larga kechikib tushadi, crash'dan keyin nolga qaytadi, shuning uchun ularni deltalar bilan o'qish kerak. Qaysi view qaysi savolga javob beradi va nimaga alert qo'yish kerak: ulanishlar, idle in transaction, lock kutish, dead tuple, wraparound yoshi, checkpoint, replikatsiya lagi. Laboratoriyada pg_stat_xact_user_tables bilan hisoblagichlar ishlashini ko'ramiz."
duration: 55
sources:
  - id: pg-monitoring
    note: "'The Cumulative Statistics System': statistikalar shared memory'da yig'iladi, jarayon ularni idle bo'lishdan oldin va PGSTAT_MIN_INTERVAL dan tez-tez bo'lmagan holda umumiy xotiraga yozadi, tranzaksiya oxirigacha o'qilgan qiymatlar keshlanadi, toza o'chirishda statistika saqlanadi, crash'dan keyin nolga qaytadi; dinamik va kumulyativ view'lar ro'yxati va ustun tavsiflari (pg_stat_database, pg_stat_user_tables, pg_stat_io, pg_stat_checkpointer, pg_stat_replication, pg_stat_lock, pg_stat_autovacuum_scores)"
  - id: pg-monitoring-locks
    note: "'Viewing Locks': pg_locks va kutayotgan sessiyalarni topish uchun pg_blocking_pids() ishlatilishi"
  - id: rogov
    note: "Kitobning monitoring va statistika haqidagi qismi (PostgreSQL 14 bo'yicha) umumiy g'oya uchun fon; darsdagi har bir view, ustun va default PostgreSQL 19 hujjati va laboratoriya natijasi bilan qayta tekshirilgan"
quiz:
  - q: "Tranzaksiya ichida UPDATE bajardingiz, shu tranzaksiyaning o'zida pg_stat_user_tables.n_tup_upd ni o'qidingiz va qiymat oshmaganini ko'rdingiz. Nima uchun?"
    options:
      - "UPDATE hali commit bo'lmagan, shuning uchun PostgreSQL uni hisoblagichga qo'shmaydi"
      - "n_tup_upd faqat autovacuum ishlagandan keyin yangilanadi"
      - "Jarayon hisoblagichlarni lokal yig'ib, idle bo'lishdan oldin shared memory'ga yozadi, o'qilgan qiymatlar esa tranzaksiya oxirigacha keshlanadi; joriy tranzaksiyaning o'z hisoblagichlari pg_stat_xact_user_tables da ko'rinadi"
      - "track_counts o'chirilgan, shuning uchun UPDATE hisoblanmaydi"
    answer: 2
    explain: "Kumulyativ statistika kechikib tushadi: backend o'z hisoblagichlarini lokal yig'adi va tranzaksiya tugab jarayon idle bo'lishdan oldin umumiy xotiraga yozadi (kamida bir PGSTAT_MIN_INTERVAL oralig'ida). stats_fetch_consistency default'da cache, shuning uchun bir tranzaksiya ichida qiymat o'zgarmaydi. Commit bo'lmaganlik sabab emas: hisoblagichlar rollback qilingan qatorlarni ham sanaydi. pg_stat_xact_* view'lari esa shu tranzaksiyaning hozirgi hisoblagichlarini ko'rsatadi."
  - q: "pg_stat_user_tables da bir jadval uchun n_dead_tup katta, last_autovacuum esa bir hafta oldin, autovacuum yoqilgan. Birinchi navbatda nimani tekshirasiz?"
    options:
      - "pg_stat_activity da juda eski xact_start yoki backend_xmin bilan ochiq tranzaksiya: u dead tuple'larni tozalashga to'sqinlik qiladi"
      - "shared_buffers kichikligi: dead tuple buffer'ga sig'masa vacuum ishlamaydi"
      - "track_io_timing o'chiqligi: shuning uchun vacuum I/O vaqtini ko'rmaydi"
      - "pg_stat_io.hits: hit kam bo'lsa autovacuum to'xtaydi"
    answer: 0
    explain: "Autovacuum ishlasa ham, eng eski faol snapshot'dan keyin o'lgan tuple'larni olib tashlay olmaydi. Shuning uchun n_dead_tup o'sadi va tozalanmaydi. Uzun tranzaksiya, idle in transaction sessiya yoki to'xtab qolgan replication slot (28-darsda) odatiy sabab. Boshqa variantlar vacuum'ning ishlashiga bog'liq emas."
  - q: "pg_stat_checkpointer da num_requested num_timed dan ancha katta. Bu nimani bildiradi va nimani ko'rish kerak?"
    options:
      - "Checkpointer kam ishlayapti, checkpoint_timeout ni kamaytirish kerak"
      - "Disk sekin: buffers_written ni kamaytirish uchun bgwriter_delay ni oshirish kerak"
      - "Statistika buzilgan: num_requested faqat qo'lda CHECKPOINT buyrug'ini sanaydi"
      - "Checkpoint'lar vaqt bo'yicha emas, WAL hajmi (max_wal_size) yetib kelgani uchun boshlanyapti; max_wal_size va WAL yozish tezligini ko'rish kerak (75-darsda)"
    answer: 3
    explain: "num_timed rejalashtirilgan (checkpoint_timeout), num_requested esa so'ralgan checkpoint'lar soni: WAL hajmi max_wal_size ga yaqinlashganda, CHECKPOINT buyrug'i yoki boshqa sabab bilan. Requested ustun bo'lsa, odatda WAL tez yoziladi va max_wal_size kichik. Qo'lda CHECKPOINT ham requested hisoblanadi, lekin ommaviy ko'payish sababi odatda WAL hajmi."
  - q: "Grafana'da xact_commit grafigi bir lahzada nolga tushib, keyin yana o'sa boshladi. Server qayta ishga tushirilganini aytishmadi. Eng mumkin bo'lgan izoh?"
    options:
      - "Ma'lumotlar bazasi o'zgartirildi (ALTER DATABASE), hisoblagich yangilandi"
      - "Statistika reset bo'lgan: pg_stat_reset() chaqirilgan yoki server toza bo'lmagan to'xtashdan (crash, immediate shutdown, PITR) qayta ishga tushgan"
      - "xact_commit 32 bitli va to'lib ketgan"
      - "autovacuum hisoblagichlarni tozalagan"
    answer: 1
    explain: "Kumulyativ hisoblagichlar faqat toza o'chirishda diskka saqlanadi. Crash, immediate shutdown, base backup'dan yoki PITR bilan boshlashda hammasi nolga qaytadi; pg_stat_reset() ham shuni qiladi. Shuning uchun monitoring qiymatni emas, deltani oladi va kamayishni reset deb qabul qiladi. Counter bigint, to'lib ketmaydi; autovacuum ularni tozalamaydi."
  - q: "pg_stat_activity da 40 ta sessiyaning wait_event_type = 'Lock'. Muammoni topishning eng to'g'ri yo'li qaysi?"
    options:
      - "max_connections ni oshirish"
      - "Hamma sessiyani pg_terminate_backend bilan o'ldirish"
      - "pg_blocking_pids(pid) bilan har kutayotgan sessiyaning bloklovchisini topib, bloklovchi tranzaksiya nima qilayotganini (state, xact_start, query) ko'rish"
      - "pg_stat_user_tables.seq_scan ni tekshirish"
    answer: 2
    explain: "Lock kutishda sessiyalar ro'yxati sababni emas, oqibatni ko'rsatadi. Sabab - bloklovchi tranzaksiya, ko'pincha idle in transaction yoki sekin DDL. pg_blocking_pids() uni topadi, pg_stat_activity da esa uning holati ko'rinadi (70-darsda DDL qulf navbati). Limitni ko'tarish yoki hammani o'ldirish sababni yo'qotmaydi."
  - q: "pg_stat_user_indexes da idx_scan = 0 bo'lgan indeksni darhol DROP qilish xavfsizmi?"
    options:
      - "Yo'q: indeks unique yoki PRIMARY KEY constraint'ni ta'minlashi, statistika yaqinda reset bo'lgan bo'lishi yoki indeks faqat replikada yoki kam uchraydigan hisobotlarda ishlatilishi mumkin"
      - "Ha: nol skan indeks hech qachon kerak emasligini isbotlaydi"
      - "Ha, lekin faqat indeks bloat bo'lsa"
      - "Yo'q, chunki idx_scan hisoblagichi faqat index-only scan'larni sanaydi"
    answer: 0
    explain: "idx_scan statistika boshlangandan beri skanlarni sanaydi. Reset yoki crash undan keyin nol beradi; replikadagi skanlar asosiy serverda hisoblanmaydi; unique indeks skan qilinmasa ham insert'larda yagonalikni tekshiradi. Shuning uchun nol skan nomzod, hukm emas: constraint'larni chiqarib, statistika yoshini (stats_reset) tekshiring."
task:
  title: "Ishlatilmayotgan indekslar view'si"
  prompt: |
    Boshlang'ich kod `payments` jadvali va `unused_indexes` view'sini yaratadi: u `pg_stat_user_indexes` dan `idx_scan = 0` bo'lgan indekslarni qaytaradi. Lekin view `PRIMARY KEY` va `UNIQUE` constraint'lar indekslarini ham chiqaryapti, ularni o'chirib bo'lmaydi.

    View'ni to'g'rilang: u faqat constraint'ga bog'liq bo'lmagan, skan qilinmagan indekslarni qaytarsin. Ustunlar:

    - `index_name` (text): indeks nomi;
    - `size_bytes` (bigint): indeks hajmi, `pg_relation_size` bilan.

    Natijada `payments_status_idx` va `payments_created_idx` bo'lishi, `payments_pkey` va `payments_external_ref_key` bo'lmasligi kerak. Tekshiruv view'ni shu bazada o'qiydi.
  lang: sql
  starter: |
    create table payments (
      id bigint primary key,
      external_ref text not null unique,
      status text not null,
      created_at timestamptz not null
    );
    insert into payments
    select g, 'ref-' || g, case when g % 10 = 0 then 'failed' else 'ok' end,
           timestamptz '2026-01-01' + g * interval '1 minute'
    from generate_series(1, 5000) g;
    create index payments_status_idx on payments (status);
    create index payments_created_idx on payments (created_at);
    analyze payments;

    create view unused_indexes as
    select s.indexrelname::text as index_name,
           pg_relation_size(s.indexrelid) as size_bytes
    from pg_stat_user_indexes s
    where s.relname = 'payments' and s.idx_scan = 0;

    select index_name from unused_indexes order by 1;
  solution: |
    create table payments (
      id bigint primary key,
      external_ref text not null unique,
      status text not null,
      created_at timestamptz not null
    );
    insert into payments
    select g, 'ref-' || g, case when g % 10 = 0 then 'failed' else 'ok' end,
           timestamptz '2026-01-01' + g * interval '1 minute'
    from generate_series(1, 5000) g;
    create index payments_status_idx on payments (status);
    create index payments_created_idx on payments (created_at);
    analyze payments;

    create view unused_indexes as
    select s.indexrelname::text as index_name,
           pg_relation_size(s.indexrelid) as size_bytes
    from pg_stat_user_indexes s
    join pg_index i on i.indexrelid = s.indexrelid
    where s.relname = 'payments'
      and s.idx_scan = 0
      and not i.indisunique
      and not i.indisprimary
      and not i.indisexclusion;

    select index_name from unused_indexes order by 1;
  solutionNotes: |
    - `pg_stat_user_indexes` faqat skan hisoblagichini beradi, indeksning constraint'ga bog'liqligini bilmaydi. Buni `pg_index` ko'rsatadi: `indisunique`, `indisprimary` va `indisexclusion` bayroqlari.
    - `PRIMARY KEY` va `UNIQUE` indekslar `idx_scan = 0` bo'lsa ham kerak: ular har INSERT va UPDATE da yagonalikni tekshiradi, skan sifatida hisoblanmaydi.
    - Bu so'rov faqat nomzodlarni beradi. O'chirishdan oldin `stats_reset` ni (statistika yoshi), replikalardagi ishlatilishni va choraklik hisobotlar kabi kam uchraydigan so'rovlarni tekshiring.
    - Laboratoriyada hisoblagichlar flush qilinmagani uchun `idx_scan` doim 0 ko'rinadi; real serverda ishlatilgan indekslar bu ro'yxatga tushmaydi.
  checklist:
    - "view faqat constraint'ga bog'liq bo'lmagan indekslarni qaytaradi"
    - "payments_pkey va payments_external_ref_key natijada yo'q"
    - "payments_status_idx va payments_created_idx natijada bor"
    - "size_bytes pg_relation_size dan olingan"
---

## Muammo

Dushanba ertalab ilova "sekin" deb shikoyat qila boshladi. Kod o'zgarmagan, trafik odatdagidek. APM faqat so'rov vaqti oshganini ko'rsatadi, sababini emas. Bir vaqtda bir necha gipoteza bor: ulanishlar tugayapti, kimdir tranzaksiyani ochiq qoldirib vacuum'ni to'xtatgan, indeks ishlatilmayapti, checkpoint'lar tez-tez bo'layapti, replika orqada qoldi. Har biriga javob PostgreSQL ichida bor, lekin qaysi view'da, qaysi ustunda va raqam aslida nimani anglatishini bilmasangiz, grafik chizish yetarli emas. Ko'p jamoa yo uzoq vaqt hech narsa o'lchamaydi, yo yuzlab metrikani yig'ib, qaysi biri signal ekanini ajrata olmaydi.

Bu dars PostgreSQL'ning o'z ko'rsatkichlari qanday ishlashini va ularning ichidan nimaga alert qo'yish kerakligini beradi. Keyingi darslarda sozlash (92-dars) va pooling (93-dars) shu raqamlarga tayanadi.

## Asosiy g'oya

### Ikki xil ma'lumot

Hujjat ikkita mustaqil tizimni ajratadi.

Birinchisi **dinamik ko'rsatkichlar**: hozir nima bo'layotgani. `pg_stat_activity` har server jarayoni uchun bir qator beradi (holat, joriy so'rov, kutish sababi), `pg_stat_replication` har walsender uchun, `pg_locks` har ushlangan yoki kutilayotgan qulf uchun. Bu ma'lumot `track_activities` (default on) bilan boshqariladi va har doim joriy.

Ikkinchisi **kumulyativ statistika** (cumulative statistics system): server ishga tushgandan beri yig'ilgan hisoblagichlar. Jadvalga necha marta skan qilingan, nechta tuple qo'shilgan, necha disk bloki o'qilgan, checkpoint nechta bo'lgan. Hisoblagich faqat o'sadi. Nima bo'layotganini bilish uchun ikki vaqtdagi qiymat farqini (delta) olasiz.

```mermaid
flowchart LR
    B["backend: lokal hisoblagichlar"] -- "idle bo'lishdan oldin, kamida PGSTAT_MIN_INTERVAL oralig'ida" --> S[("shared memory statistikasi")]
    S --> V["pg_stat_* view'lari"]
    S -- "toza to'xtatishda" --> D["pg_stat katalogi"]
    D -- "ishga tushganda" --> S
    V -- "tranzaksiya oxirigacha keshlanadi" --> Q["so'rovingiz"]
```

### Qoidalar, ular monitoring natijasini o'zgartiradi

Hujjatdan uchta qoida:

1. **Kechikish.** Har jarayon hisoblagichlarni lokal yig'adi va ularni umumiy xotiraga jarayon idle bo'lishdan oldin yozadi, lekin `PGSTAT_MIN_INTERVAL` (default 1 sekund) dan tez-tez emas. Ishlayotgan tranzaksiya yoki so'rov hali ko'rinmaydi. Joriy so'rov matni (`pg_stat_activity.query`) bundan mustasno: u doim joriy.
2. **Keshlash.** `stats_fetch_consistency` default'da `cache`: o'qilgan qiymat tranzaksiya oxirigacha eslab qolinadi. Bir tranzaksiyada ikki marta `pg_stat_database` ni o'qisangiz, ikkinchi natija birinchisi bilan bir xil. Bu atayin: bir necha so'rovni bir-biri bilan solishtirish mumkin bo'ladi. `snapshot` rejimi hamma statistikani bir lahzaga muzlatadi (xotira ko'proq), `none` har o'qishda yangi qiymat oladi. Keshni `pg_stat_clear_snapshot()` tozalaydi.
3. **Umr.** Toza o'chirishda statistika diskka saqlanadi va keyingi ishga tushishda tiklanadi. Crash, `immediate` o'chirish, base backup'dan yoki PITR bilan boshlashda hammasi nolga qaytadi. `pg_stat_reset()` ham shuni qiladi. Shuning uchun monitoring tizimi hisoblagich kamayganini reset deb tushunishi kerak.

Ikki umumiy tashvish ham bor. Statistika yig'ish narxi bor: `track_counts` (default on) jadval va indeks hisoblagichlarini, `track_io_timing` (default off) I/O vaqtini, `track_functions` (default none) funksiya chaqiruvlarini boshqaradi. Oddiy foydalanuvchi boshqa rolning sessiyasida so'rov matnini ko'rmaydi (ustunlar null), faqat `pg_read_all_stats` a'zolari va superuser hammasini ko'radi.

## Chuqurroq: qaysi view qaysi savolga javob beradi

Laboratoriyada ham view'lar mavjud, ustunlarini katalogdan o'qib tekshirish mumkin. Asosiylari:

| View | Savol | Muhim ustunlar |
|---|---|---|
| `pg_stat_activity` | Kim nima qilyapti? | `state`, `wait_event_type`, `wait_event`, `xact_start`, `state_change`, `backend_xmin`, `query` |
| `pg_stat_database` | Baza darajasida umumiy rasm | `xact_commit`, `xact_rollback`, `blks_read`, `blks_hit`, `temp_files`, `temp_bytes`, `deadlocks`, `idle_in_transaction_time` |
| `pg_stat_user_tables` | Jadval qanday ishlatiladi va tozalanadi? | `seq_scan`, `idx_scan`, `n_tup_*`, `n_tup_hot_upd`, `n_live_tup`, `n_dead_tup`, `last_autovacuum`, `last_autoanalyze` |
| `pg_stat_user_indexes` | Indeks ishlatiladimi? | `idx_scan`, `last_idx_scan` |
| `pg_stat_io` | Qaysi jarayon qancha I/O qilyapti? | `backend_type`, `object`, `context`, `reads`, `writes`, `hits`, `evictions`, `fsyncs` |
| `pg_stat_checkpointer` | Checkpoint'lar nega bo'lyapti? | `num_timed`, `num_requested`, `write_time`, `sync_time`, `buffers_written` |
| `pg_stat_wal` | WAL qancha yoziladi? | `wal_records`, `wal_fpi`, `wal_bytes`, `wal_buffers_full` |
| `pg_stat_replication` | Replika qancha orqada? | `state`, `sent_lsn`, `replay_lsn`, `write_lag`, `flush_lag`, `replay_lag` |

Eslatmalar, ular noto'g'ri xulosadan saqlaydi:

- `pg_stat_activity.state` asosiy qiymatlari: `active`, `idle`, `idle in transaction` va `idle in transaction (aborted)`. `xact_start` tranzaksiya yoshini, `state_change` oxirgi holat o'zgargan vaqtni beradi. Tranzaksiya ochiq, lekin `idle in transaction` bo'lsa, u hech narsa qilmayapti va snapshot'ni ushlab turibdi.
- `pg_stat_user_tables.n_dead_tup` va `n_live_tup` taxmin qiymatlar, aniq hisob emas: autovacuum ularga qarab ishga tushadi (31-darsda).
- `pg_stat_database.blks_hit` faqat PostgreSQL buffer keshidagi topilishlarni sanaydi, OS page cache hisobga olinmaydi (15-darsda). Shu sababli `blks_hit / (blks_hit + blks_read)` nisbati "keshdan o'qildi" degani emas, "shared_buffers dan o'qildi" degani.
- `pg_stat_io` PostgreSQL 19 da ham bor: backend turi, obyekt (`relation`, `temp relation`, `wal`) va kontekst (`normal`, `init`, `vacuum`, `bulkread`, `bulkwrite`) bo'yicha ajratilgan. Qaysi jarayon (backend, checkpointer, autovacuum) disk bilan band ekanini shu ko'rsatadi.
- PostgreSQL 19 hujjatida yangi view'lar bor: `pg_stat_lock` (qulf turi bo'yicha kutishlar soni va vaqti), `pg_stat_recovery` (recovery holati) va `pg_stat_autovacuum_scores` (har jadval uchun autovacuum ball'i: wraparound, vacuum va insert komponentlari). Oxirgisi "autovacuum nima uchun bu jadvalga hali kelmadi" savoliga to'g'ridan-to'g'ri javob beradi.
- Uzoq buyruqlar uchun `pg_stat_progress_*` view'lari (vacuum, create_index, cluster, basebackup, copy) bor: ular joriy bosqich va bajarilgan ish ulushini ko'rsatadi.

## Misol: hisoblagichlarni laboratoriyada ko'rish

Avval view'larning o'zi: ularning ustunlari katalogdan o'qiladi, shuning uchun hujjatdagi ro'yxat bilan solishtirish oson.

```pg run
select c.relname, string_agg(a.attname, ', ' order by a.attnum) as columns
from pg_class c
join pg_namespace n on n.oid = c.relnamespace
join pg_attribute a on a.attrelid = c.oid and a.attnum > 0 and not a.attisdropped
where n.nspname = 'pg_catalog'
  and c.relname in ('pg_stat_checkpointer', 'pg_stat_wal')
group by c.relname
order by c.relname;
```

```text
 relname              | columns
----------------------+-------------------------------------------------------------------------------------------------------------------------------------------------------------------
 pg_stat_checkpointer | num_timed, num_requested, num_done, restartpoints_timed, restartpoints_req, restartpoints_done, write_time, sync_time, buffers_written, slru_written, stats_reset
 pg_stat_wal          | wal_records, wal_fpi, wal_bytes, wal_fpi_bytes, wal_buffers_full, stats_reset
(2 rows)
```

`pg_stat_checkpointer` dagi `num_timed` va `num_requested` aynan shu savolga javob beradi: checkpoint vaqt bilan boshlandimi yoki WAL hajmi sabab so'raldimi. `wal_fpi` ustuni `pg_stat_wal` da full page image'lar sonini ko'rsatadi: checkpoint'dan keyin u ko'tariladi (74-darsda). Endi o'z sessiyamiz va wraparound yoshi.

```pg run
select backend_type, state, wait_event_type, xact_start is not null as in_transaction
from pg_stat_activity
where pid = pg_backend_pid();

select datname,
       age(datfrozenxid) < current_setting('autovacuum_freeze_max_age')::int as below_freeze_max_age
from pg_database
where datname = current_database();
```

```text
 backend_type       | state  | wait_event_type | in_transaction
--------------------+--------+-----------------+----------------
 standalone backend | active | NULL            | t
(1 row)

 datname  | below_freeze_max_age
----------+----------------------
 postgres | t
(1 row)
```

Birinchi so'rov o'zimizning sessiyani ko'rsatadi: `active`, kutish yo'q (`wait_event_type` NULL), tranzaksiyada (har buyruq o'z tranzaksiyasida). Real serverda bu yerda boshqa sessiyalar ham bo'ladi. Ikkinchisi wraparound xavfi tekshiruvining asosi: `age(datfrozenxid)` eng eski muzlatilmagan xid yoshi, `autovacuum_freeze_max_age` (default 200 million) ga yetganda autovacuum majburan ishga tushadi (27-darsda). Monitoringda shu nisbatni kuzatasiz.

Endi hisoblagichlarning o'zi. Joriy sessiya hisoblagichlari hali umumiy xotiraga yozilmagan, ularni `pg_stat_xact_user_tables` ko'rsatadi. U jadvalning sessiyadagi barcha hisoblagichlarini beradi (yuklash ham shunga kiradi), shuning uchun avval ish boshlanishidagi holatni vaqtinchalik jadvalga yozib olamiz, keyin deltani olamiz.

```pg run
create table orders (
  id bigint primary key,
  customer_id int not null,
  status text not null
);
insert into orders select g, g % 500, 'new' from generate_series(1, 10000) g;
create index orders_customer_idx on orders (customer_id);
vacuum analyze orders;

create temp table snap as
  select seq_scan, idx_scan, n_tup_upd, n_tup_hot_upd
  from pg_stat_xact_user_tables where relname = 'orders';

select * from orders where id = 42;
select count(*) from orders where customer_id = 7;
select count(*) from orders where status = 'new';
update orders set status = 'paid' where id <= 100;

select x.seq_scan - s.seq_scan as seq_scan,
       x.idx_scan - s.idx_scan as idx_scan,
       x.n_tup_upd - s.n_tup_upd as n_tup_upd,
       x.n_tup_hot_upd - s.n_tup_hot_upd as n_tup_hot_upd
from pg_stat_xact_user_tables x, snap s
where x.relname = 'orders';
```

```text
 id | customer_id | status
----+-------------+--------
 42 | 42          | new
(1 row)

 count
-------
 20
(1 row)

 count
-------
 10000
(1 row)

 seq_scan | idx_scan | n_tup_upd | n_tup_hot_upd
----------+----------+-----------+---------------
 1        | 3        | 100       | 0
(1 row)
```

Delta bilan to'rt so'rovning izi ko'rinadi. `seq_scan` 1: faqat `status = 'new'` so'rovi indekssiz va butun jadvalni o'qidi (hamma qatorda `new`). `idx_scan` 3: `id = 42`, `customer_id = 7` va `UPDATE ... WHERE id <= 100` indeks orqali o'tdi. `n_tup_upd` 100 yangilangan qator. `n_tup_hot_upd` 0: `vacuum` sahifalarni to'ldirgan (fillfactor 100), yangi versiyaga o'sha sahifada joy yo'q, shuning uchun HOT update bo'lmadi (13-darsda). Shu bitta ustun yozuv ko'p jadvalda fillfactor kerakligini bildiradi.

Oddiy `pg_stat_user_tables` esa bu qiymatlarni hozircha ko'rsatmaydi: hisoblagichlar flush bo'lmagan. Real serverda jarayon idle bo'lganda ular umumiy xotiraga tushadi va view'lar yangilanadi, laboratoriyaning yagona standalone jarayoni esa hisoblagichlarni umumiy joyga chiqarmaydi. Shu sababli laboratoriyada hisoblagichlarni faqat `pg_stat_xact_*` orqali ko'ramiz.

### Mashq: ishlatilmayotgan indekslar view'si

Starter `unused_indexes` view'sini yaratadi, lekin u constraint indekslarini ham chiqaryapti. Faqat o'chirish mumkin bo'lgan nomzodlarni qoldiring.

```pg run
create table payments (
  id bigint primary key,
  external_ref text not null unique,
  status text not null,
  created_at timestamptz not null
);
insert into payments
select g, 'ref-' || g, case when g % 10 = 0 then 'failed' else 'ok' end,
       timestamptz '2026-01-01' + g * interval '1 minute'
from generate_series(1, 5000) g;
create index payments_status_idx on payments (status);
create index payments_created_idx on payments (created_at);
analyze payments;

create view unused_indexes as
select s.indexrelname::text as index_name,
       pg_relation_size(s.indexrelid) as size_bytes
from pg_stat_user_indexes s
where s.relname = 'payments' and s.idx_scan = 0;

select index_name from unused_indexes order by 1;
```

```pg test
select 'unused_indexes view mavjud' as test,
       to_regclass('unused_indexes') is not null as ok;
select 'payments_status_idx ro''yxatda' as test,
       exists (select 1 from unused_indexes where index_name = 'payments_status_idx') as ok;
select 'payments_created_idx ro''yxatda' as test,
       exists (select 1 from unused_indexes where index_name = 'payments_created_idx') as ok;
select 'PRIMARY KEY indeksi ro''yxatda yo''q' as test,
       not exists (select 1 from unused_indexes where index_name = 'payments_pkey') as ok;
select 'UNIQUE indeks ro''yxatda yo''q' as test,
       not exists (select 1 from unused_indexes where index_name = 'payments_external_ref_key') as ok;
select 'size_bytes musbat' as test,
       (select count(*) from unused_indexes where size_bytes > 0) = 2 as ok;
```

## Qachon qo'llamaslik kerak

Monitoring bo'yicha keng tarqalgan noto'g'ri qarorlar:

- Hisoblagichni qiymat sifatida chizish. `xact_commit` doimo o'sadi, uning o'zi hech narsa bermaydi. Foydali bo'lgani: vaqt oralig'idagi delta (sekundiga commit) va rollback'ning commit'ga nisbati. Reset'ni (kamayishni) ishlovchi tizim kerak.
- `idx_scan = 0` ni "indeks kerak emas" deb tushunish. Yuqoridagi mashq buni ko'rsatadi: constraint indekslari skan qilinmasa ham kerak, statistika yaqinda reset bo'lgan bo'lishi mumkin, replika alohida hisoblaydi, choraklik hisobot yiliga to'rt marta ishlatadi. O'chirishdan oldin `pg_stat_database.stats_reset` va indeks yoshini ko'ring (48-darsda).
- Hamma narsani 1 sekundda so'rash. `pg_stat_activity` va `pg_locks` ni har sekund so'rash o'zi yuk. Dinamik view'lar uchun 10-30 sekund odatda yetadi, kumulyativ hisoblagich uchun o'rtacha qiymat yetarli.
- Cache hit ratio'ga ishonish. Yuqori nisbat sekin so'rovlar yo'qligini bildirmaydi (bitta noto'g'ri indeks millionlab "hit" beradi), past nisbat esa OS cache ishlayotgan bo'lsa muammo bo'lmasligi mumkin. U o'zgarishni ko'rsatadi, mutlaq sog'liqni emas.
- `track_io_timing` ni asossiz yoqish. U har I/O uchun soat o'qishni qo'shadi; ba'zi platformalarda bu sezilarli. Yoqishdan oldin `pg_test_timing` bilan tekshiring va keyin `pg_stat_io` dagi `read_time`, `write_time` ustunlariga tayaning.
- View'lar PostgreSQL'ning o'z jarayonini ko'rsatadi, ilovaning emas. Sekin so'rovning o'zini topish uchun `pg_stat_statements` va `auto_explain` kerak (64-darsda).

## Production'da

Quyidagi signallarni alert yoki dashboard'ga qo'ying. Ularning har biri ma'lum bir mexanizmga ishora qiladi:

| Signal | Manba | Nimaga ishora |
|---|---|---|
| `client backend` soni / `max_connections` | `pg_stat_activity` | Ulanishlar tanqisligi, pool kerak (93-dars) |
| `idle in transaction` sessiyalar, eng eskisining `now() - xact_start` | `pg_stat_activity` | Ochiq tranzaksiya vacuum'ni to'xtatadi; `idle_in_transaction_session_timeout` (default 0, ya'ni o'chiq) |
| `wait_event_type = 'Lock'` sessiyalar soni | `pg_stat_activity`, `pg_blocking_pids()` | Lock navbati, DDL yoki uzoq tranzaksiya (70-dars) |
| `n_dead_tup` ning `n_live_tup` ga nisbati va `last_autovacuum` | `pg_stat_user_tables` | Vacuum yetishmayapti yoki to'sqinlik qilinyapti (35-dars) |
| `age(datfrozenxid)` va `autovacuum_freeze_max_age` nisbati | `pg_database` | Wraparound'ga yaqinlik (27-dars) |
| `num_requested` ulushi | `pg_stat_checkpointer` | `max_wal_size` kichik yoki WAL tez yoziladi (75-dars) |
| `replay_lag`, slot'ning `wal_status` | `pg_stat_replication`, `pg_replication_slots` | Replika orqada, slot WAL ushlab turibdi (83-dars) |
| `temp_files`, `temp_bytes` delta | `pg_stat_database` | `work_mem` yetmayapti (59-dars) |
| `deadlocks` delta, `xact_rollback` ulushi | `pg_stat_database` | Ilova mantig'idagi tartib yoki xato oqimi (67-dars) |

Qo'shimcha amaliyot: `log_lock_waits` (19 da default on) `deadlock_timeout` (default 1 s) dan uzoq kutishlarni logga yozadi; `log_checkpoints` va `log_autovacuum_min_duration` ni yoqib, hisoblagichlarni log bilan to'ldiring. `pg_stat_statements` extension'i qo'shimcha (preload kerak) va kumulyativ so'rov statistikasini beradi. Tashqi tizim (postgres_exporter, Datadog agent, Grafana) shu view'larni o'qiydi: ular qaysi ustunni olishini bilib, delta va reset'ni to'g'ri qayta ishlashini tekshiring.

## Xulosa

- Ikki tizim bor: dinamik view'lar (`pg_stat_activity`, `pg_locks`) hozirgi holatni, kumulyativ hisoblagichlar (`pg_stat_database`, `pg_stat_user_tables`, `pg_stat_io`) tarixni beradi.
- Hisoblagichlar jarayon lokalida yig'iladi, idle bo'lishdan oldin umumiy xotiraga tushadi, tranzaksiya ichida keshlanadi va crash yoki reset'dan keyin nolga qaytadi: qiymat emas, delta o'qiladi.
- Eng foydali savollar: ulanishlar tugayaptimi, `idle in transaction` bormi, lock kutish bormi, dead tuple tozalanyaptimi, wraparound yoshi, checkpoint turi, replika lagi.
- `idx_scan = 0` o'chirish uchun nomzod, hukm emas: constraint indekslarini chiqaring va statistika yoshini tekshiring.
- PostgreSQL 19 da `pg_stat_lock`, `pg_stat_recovery` va `pg_stat_autovacuum_scores` qo'shilgan; autovacuum navbatini tushuntirishda oxirgisi qulay.
- Keyingi dars: shu raqamlarga qarab konfiguratsiyani qanday sozlash (xotira, WAL, planner, autovacuum).
