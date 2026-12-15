---
n: 60
slug: parallel-query
title: "Parallel query"
summary: "Parallel query leader jarayon va background worker'lar (Gather yoki Gather Merge ostidagi partial plan) bilan bir so'rovni bir nechta CPU'ga bo'ladi. Planner parallel plan'ni jadval hajmi (min_parallel_table_scan_size 8MB, har 3 baravar kattalikka yana bitta worker), parallel_setup_cost (1000) va parallel_tuple_cost (0.1) bilan solishtiradi; worker soni max_parallel_workers_per_gather (2), max_parallel_workers (8) va max_worker_processes (8) bilan cheklanadi, reja bilan ishga tushgan worker soni farq qilishi mumkin (Workers Planned va Workers Launched). Parallel safe, restricted va unsafe funksiyalar, parallel scan, join, aggregate. Laboratoriya worker ishga tusha olmaydigan bitta jarayon: Gather'lar EXPLAIN'da ko'rinadi va Workers Launched: 0 bo'ladi."
duration: 55
sources:
  - id: pg-parallel
    note: "Parallel Query bobi: Gather va Gather Merge, qachon parallel plan tuziladi va qachon tuzilmaydi (yozuvchi so'rovlar, kursor, PARALLEL UNSAFE funksiya, ichma-ich parallel), parallel scan, join (Parallel Hash), Partial va Finalize Aggregate, Parallel Append, parallel safe/restricted/unsafe va funksiyalarni PARALLEL SAFE bilan belgilash"
  - id: rogov
    note: "Kitobning parallel bajarish haqidagi qismi (PostgreSQL 14 bo'yicha) fon sifatida; bu darsdagi har bir fakt PostgreSQL 19 hujjati, allpaths.c (compute_parallel_worker) manba kodi va laboratoriya natijasi bilan qayta tekshirilgan"
  - id: pg-query-config
    note: "Query Planning va Resource Consumption bo'limlari: parallel_setup_cost (1000), parallel_tuple_cost (0.1), min_parallel_table_scan_size (8MB), min_parallel_index_scan_size (512kB), max_worker_processes (8), max_parallel_workers_per_gather (2), max_parallel_workers (8), parallel_leader_participation (on), debug_parallel_query"
quiz:
  - q: "EXPLAIN'da 'Workers Planned: 4', EXPLAIN ANALYZE'da esa 'Workers Launched: 1' chiqdi. Natija to'g'rimi va nega shunday bo'lishi mumkin?"
    options:
      - "Natija noto'g'ri: planner 4 ta worker va'da qilgan, 1 ta ishga tushsa so'rov xato bilan tugashi kerak"
      - "To'g'ri: worker'lar umumiy cheklangan pool'dan olinadi (max_parallel_workers va max_worker_processes), shu paytda band bo'lsa so'rov kamroq worker bilan yoki umuman worker'siz, leader'ning o'zi bilan ishlaydi"
      - "Planner ikkinchi marta rejalashtirgan va 1 ta worker tanlagan"
      - "Worker'lar soni faqat parallel_leader_participation bilan belgilanadi"
    answer: 1
    explain: "Hujjat aniq aytadi: parallel query rejalangandan kamroq, hatto nol worker bilan ishlashi mumkin: bunda leader Gather ostidagi qismni o'zi bajaradi. Natija baribir to'g'ri. Shu sababli Workers Planned va Workers Launched farqi monitoring signali (qarang: 'Production'da')."
  - q: "Quyidagi so'rovlardan qaysi biri parallel plan olishi mumkin emas?"
    options:
      - "SELECT count(*) FROM orders WHERE total > 100"
      - "SELECT ... GROUP BY customer_id, bunda agregatda DISTINCT yo'q"
      - "CREATE TABLE report AS SELECT ... (ichki SELECT katta jadvalni o'qiydi)"
      - "WITH moved AS (DELETE FROM orders WHERE ... RETURNING *) SELECT count(*) FROM moved"
    answer: 3
    explain: "Ma'lumot yozadigan yoki qatorlarni qulflaydigan so'rov, shu jumladan CTE ichidagi DELETE, parallel plan olmaydi. Istisno: CREATE TABLE AS, SELECT INTO, CREATE MATERIALIZED VIEW va REFRESH MATERIALIZED VIEW ichidagi SELECT qismi parallel bo'lishi mumkin. Oddiy agregat va guruhlash parallel bo'la oladi."
  - q: "Katta jadvalda WHERE normalize_phone(phone) = $1 so'rovi Parallel Seq Scan o'rniga oddiy Seq Scan bilan ishlayapti, normalize_phone esa o'zingiz yozgan plpgsql funksiya. Birinchi tekshiriladigan narsa nima?"
    options:
      - "Funksiya PARALLEL SAFE deb belgilanganmi: foydalanuvchi funksiyalari default'da PARALLEL UNSAFE, bunday funksiya so'rovda bo'lsa parallel plan butunlay yo'qoladi (funksiya haqiqatan xavfsiz bo'lsagina belgilang)"
      - "max_connections yetarlimi"
      - "jit yoqilganmi"
      - "Funksiyani SQL'ga o'zgartirish parallel'ni majburan yoqadi"
    answer: 0
    explain: "Planner funksiya tanasini tahlil qilmaydi, shuning uchun belgilanmagan funksiya parallel unsafe hisoblanadi. Belgilash mas'uliyati sizda: funksiya yozmasligi, tranzaksiya holatini o'zgartirmasligi, sequence'ga tegmasligi va vaqtinchalik jadvallarni o'qimasligi kerak. Plpgsql'ni SQL'ga o'zgartirish o'z-o'zidan parallel'ni yoqmaydi; oddiy SQL funksiya inline bo'lsa, ichidagi ifoda o'zi baholanadi, bu boshqa hodisa."
  - q: "Parallel plan 4 worker bilan ishlamoqda, work_mem = 64MB. Gather ostidagi qismda Hash Join (Parallel Hash emas) bor. Xotira sarfi haqida eng to'g'ri gap qaysi?"
    options:
      - "Jami 64MB: work_mem butun parallel so'rov uchun bo'linadi"
      - "Xotira worker'lar o'rtasida teng bo'linadi, shuning uchun har biriga 16MB"
      - "Resurs chegaralari har worker'ga alohida qo'llanadi: 4 worker + leader bo'lsa hash operatsiyasi 5 marta work_mem * hash_mem_multiplier gacha olishi mumkin, oddiy Hash Join'da esa har biri o'z nusxasini quradi"
      - "Worker'lar faqat shared_buffers bilan ishlaydi, work_mem ishlatmaydi"
    answer: 2
    explain: "Hujjat: work_mem kabi limitlar har worker'ga alohida, 4 worker ishlatgan so'rov bir worker'siz so'rovdan 5 baravargacha ko'p resurs olishi mumkin. Parallel bo'lmagan Hash Join'da inner tomon har jarayonda to'liq bajariladi va bir xil hash jadval qurilgan bo'ladi (Parallel Hash esa jadvalni birgalikda quradi)."
  - q: "Ikki jadval joined, GROUP BY bo'yicha millionlab guruh hosil bo'ladi, planner parallel agregatsiya tanlamadi. Sabab nima bo'lishi mumkin?"
    options:
      - "Parallel agregatsiya faqat count va sum bilan ishlaydi"
      - "Har worker o'z guruhlari bo'yicha partial natija beradi, Finalize Aggregate esa leader'da hamma partial'larni qayta birlashtiradi; guruhlar soni kirish qatorlariga yaqin bo'lsa leader hamma qatorni qayta ko'radi va foyda qolmaydi, planner buni narxda hisobga oladi"
      - "Planner parallel agregatsiyani faqat tartiblangan kirishda tanlaydi"
      - "GROUP BY parallel plan bilan umuman mos kelmaydi"
    answer: 1
    explain: "Parallel agregatsiya ikki bosqichli: Partial Aggregate (worker'larda) va Finalize Aggregate (leader'da). Guruhlar ko'p bo'lsa Finalize qadami deyarli hamma qatorni qayta ishlaydi. Tanlovda DISTINCT yoki ORDER BY bor agregatlar va GROUPING SETS ham parallel emas, lekin oddiy count, sum, avg bilan ishlaydi."
  - q: "Jadval 100MB, sozlamalar default (min_parallel_table_scan_size = 8MB, max_parallel_workers_per_gather = 2, jadvalda parallel_workers reloption yo'q). Parallel seq scan uchun planner nechta worker so'raydi?"
    options:
      - "1: parallel scan har doim bitta worker bilan"
      - "4: jadval hajmi 8MB dan 12 baravar katta"
      - "3: 100MB, 8MB dan 8MB, 24MB, 72MB chegaralarini oshadi, shuning uchun 3 worker, cheklov hisobga olinmaydi"
      - "2: hajm formulasi 3 worker ko'rsatadi (8MB, 24MB, 72MB chegaralari oshildi), lekin max_parallel_workers_per_gather = 2 bilan cheklanadi"
    answer: 3
    explain: "compute_parallel_worker: jadval hajmi min_parallel_table_scan_size dan oshsa 1 worker, har 3 baravar oshganda yana bittadan (8MB dan 1, 24MB dan 2, 72MB dan 3 worker), natija max_parallel_workers_per_gather bilan qirqiladi. 100MB uchun formula 3 beradi, default'da yuqori chegara 2. Ya'ni sozlamani oshirmaguncha 2 ta."
  - q: "Production'da parallel plan ko'p, lekin pg_stat_database.parallel_workers_launched parallel_workers_to_launch dan ancha past. Qaysi xulosa mantiqiy?"
    options:
      - "Sozlama to'g'ri: planner doim ko'proq so'raydi"
      - "parallel_tuple_cost juda past"
      - "Worker pool yetishmayapti: max_parallel_workers yoki max_worker_processes band (boshqa so'rovlar yoki replikatsiya worker'lari bilan bo'lishilgan) bo'lishi mumkin; yoki so'rovlar kamroq worker bilan ishlab, rejalangan tezlikni bermayapti. Pool'ni kengaytirish yoki per-gather chegarasini kamaytirish mumkin"
      - "Faqat leader'da xato bor"
    answer: 2
    explain: "Planned va launched orasidagi farq worker'lar yetishmayotganining belgisi. Hujjat tavsiyasi: yoki max_worker_processes va max_parallel_workers ni oshiring, yoki max_parallel_workers_per_gather ni kamaytiring, shunda planner kamroq so'raydi. parallel_tuple_cost rejani tanlashga ta'sir qiladi, ishga tushishga emas."
task:
  title: "Parallel plan to'siqlarini olib tashlash"
  prompt: |
    Starter ikkita jadvalni (`big`, `archive`), plpgsql funksiya `score(int)` ni va `plan_has_gather(text)` yordamchisini yaratadi. Sessiyada parallel plan uchun hamma narx to'siqlari olib tashlangan (`max_parallel_workers_per_gather = 4`, `min_parallel_table_scan_size = 0`, `parallel_setup_cost = 0`, `parallel_tuple_cost = 0`), lekin ikkala so'rov ham parallel emas:

    - `select count(*) from big where score(g) > 50`: `score` default'da PARALLEL UNSAFE;
    - `select count(*) from archive`: jadvalda `parallel_workers = 0` reloption qo'yilgan.

    Ikkalasini ham parallel qiling: `score` ni to'g'ri belgilang (u faqat argumentidan hisoblaydi, hech narsaga tegmaydi) va `archive` dan keraksiz reloption'ni olib tashlang. Funksiya tanasini o'zgartirmang.
  lang: sql
  starter: |
    create table big (id int primary key, g int, v numeric);
    insert into big select g, g % 100, g from generate_series(1, 60000) g;
    create table archive (id int primary key, v int);
    insert into archive select g, g % 10 from generate_series(1, 60000) g;
    alter table archive set (parallel_workers = 0);
    analyze;

    create function score(x int) returns int language plpgsql as $$
    begin
      return x * 2 + 1;
    end $$;

    create function plan_has_gather(q text) returns boolean language plpgsql as $$
    declare r text;
    begin
      execute 'explain (format json) ' || q into r;
      return r like '%"Node Type": "Gather"%';
    end $$;

    set max_parallel_workers_per_gather = 4;
    set min_parallel_table_scan_size = 0;
    set parallel_setup_cost = 0;
    set parallel_tuple_cost = 0;

    -- bu yerda funksiya va jadvalni tuzating:

    select plan_has_gather('select count(*) from big where score(g) > 50') as big_gather,
           plan_has_gather('select count(*) from archive') as archive_gather;
  solution: |
    create table big (id int primary key, g int, v numeric);
    insert into big select g, g % 100, g from generate_series(1, 60000) g;
    create table archive (id int primary key, v int);
    insert into archive select g, g % 10 from generate_series(1, 60000) g;
    alter table archive set (parallel_workers = 0);
    analyze;

    create function score(x int) returns int language plpgsql as $$
    begin
      return x * 2 + 1;
    end $$;

    create function plan_has_gather(q text) returns boolean language plpgsql as $$
    declare r text;
    begin
      execute 'explain (format json) ' || q into r;
      return r like '%"Node Type": "Gather"%';
    end $$;

    set max_parallel_workers_per_gather = 4;
    set min_parallel_table_scan_size = 0;
    set parallel_setup_cost = 0;
    set parallel_tuple_cost = 0;

    alter function score(int) parallel safe;
    alter table archive reset (parallel_workers);

    select plan_has_gather('select count(*) from big where score(g) > 50') as big_gather,
           plan_has_gather('select count(*) from archive') as archive_gather;
  solutionNotes: |
    - Planner funksiya tanasini tahlil qilmaydi: foydalanuvchi funksiyasi default'da `PARALLEL UNSAFE`, va bunday funksiya so'rovda bo'lsa butun so'rovda parallel plan yo'qoladi. `ALTER FUNCTION score(int) PARALLEL SAFE` shu belgini to'g'rilaydi.
    - Belgilashdan oldin funksiyani tekshiring: u ma'lumot yozmasligi, sequence'ga tegmasligi, tranzaksiya holatini o'zgartirmasligi va vaqtinchalik jadval yoki sessiya holatini o'qimasligi kerak. `score` faqat argumentidan hisoblaydi, shuning uchun `PARALLEL SAFE` to'g'ri.
    - `archive` da `parallel_workers = 0` reloption planner'ning o'z tanlovini bekor qiladi (worker soni jadval hajmidan hisoblanmaydi, 0). `ALTER TABLE ... RESET (parallel_workers)` uni olib tashlaydi, shunda hajm bo'yicha formula ishlaydi.
    - Funksiya tanasini o'zgartirish shart emas va taqiqlangan. Tekshiruv `prosrc` ning o'zgarmaganini ham ko'radi.
    - Real serverda bu sozlamalarni (nol narxlar va `min_parallel_table_scan_size = 0`) faqat tajriba uchun ishlating: ular kichik so'rovlarni ham parallel qilib qo'yadi.
  checklist:
    - "score funksiyasi PARALLEL SAFE"
    - "score tanasi o'zgarmagan"
    - "big so'rovi Gather ishlatadi"
    - "archive jadvalida parallel_workers reloption yo'q"
    - "archive so'rovi Gather ishlatadi"
---

## Muammo

Hisobot so'rovi bir jadvalning o'nlab million qatorini o'qiydi va 40 soniya ishlaydi. Server esa 16 yadroli, CPU 6 foiz band: bitta backend bitta yadroni ishlatyapti, qolgani bo'sh. Sizga "parallel query yoqilgan" deyishgan, lekin `EXPLAIN` da `Gather` yo'q. Yoki aksincha: `Gather` bor, `Workers Planned: 4`, lekin `EXPLAIN ANALYZE` da `Workers Launched: 0` va so'rov baribir sekin. Yoki: bir so'rov tezlashdi, lekin yuklama oshgach butun server sekinlashdi, chunki har so'rov to'rtta qo'shimcha jarayon oldi.

Bu uchala holat parallel query qanday ishlashini bilmasdan hal bo'lmaydi: u nima, planner uni qachon tanlaydi, nima uni taqiqlaydi va nima uchun uning narxi bor. Bu dars shuni beradi. Laboratoriya real serverdan farq qiladi: unda bitta jarayon va worker'lar yo'q. Shuning uchun `EXPLAIN` da `Gather` ni ko'ramiz, lekin ishga tushmaganini ham ko'ramiz, va bu ham o'quv materiali: aynan shu holat production'da worker'lar yetmaganda yuz beradi.

## Asosiy g'oya

### Leader, worker va Gather

Parallel query'da so'rovni boshlagan backend (leader) `Gather` yoki `Gather Merge` tuguniga yetganda `postmaster` dan bir necha background worker jarayonini so'raydi. Leader va worker'lar dynamic shared memory orqali bog'lanadi: xatolar va natija qatorlari shared memory navbatlari (`shm_mq`) orqali leader'ga qaytadi (`README.parallel`). Har worker rejaning `Gather` ostidagi qismini bajaradi, leader ham o'sha qismni bajaradi (`parallel_leader_participation`, default on) va qo'shimcha ravishda worker'lardan kelgan qatorlarni o'qiydi. `Gather` qatorlarni qulay tartibda oladi, `Gather Merge` esa worker'lar tartiblangan qatorlar bersa, tartibni saqlab birlashtiradi.

Muhim nuqta: rejaning parallel qismi partial plan bo'lishi kerak. Har worker butun natijani hosil qilsa, so'rov tezlashmasdi va natija takrorlanardi. Shuning uchun parallel qismning "haydovchi" jadvali parallel-aware scan bilan o'qiladi: har qator aynan bitta jarayonda hosil bo'ladi.

### Parallel scan, join va agregatsiya

Parallel-aware scan turlari: parallel sequential scan (blok oraliqlari jarayonlar o'rtasida bo'linadi), parallel bitmap heap scan (indeksni faqat leader o'qiydi, heap qismi bo'linadi), parallel index scan va index-only scan (faqat btree: jarayonlar navbat bilan indeks bloklarini oladi), parallel tid range scan.

Join'da haydovchi jadval parallel o'qiladi, boshqa tomon odatda to'liq har jarayonda: nested loop'da ichki tomon har jarayonda to'liq bajariladi (indeks bo'yicha qidiruv bo'lsa arzon), merge join'da ichki tomon va uning sort'i har jarayonda takrorlanadi, oddiy hash join'da har jarayon bir xil hash jadval quradi. `Parallel Hash Join` bunga istisno: jarayonlar bitta umumiy hash jadvalni birgalikda quradi (joinlar haqida 57-darsda batafsil).

Agregatsiya ikki bosqichli: har jarayon o'z qatorlari bo'yicha `Partial Aggregate` (har guruh uchun qisman natija), keyin `Gather` ortidagi `Finalize Aggregate` leader'da qisman natijalarni birlashtiradi. Agar guruhlar soni kirish qatorlariga yaqin bo'lsa, Finalize hamma narsani qayta ko'radi va foyda qolmaydi, planner shunda parallel agregatsiyani tanlamaydi. `DISTINCT` yoki `ORDER BY` bor agregatlar, tartiblangan to'plam agregatlari va `GROUPING SETS` parallel bo'lmaydi. Bir nechta manbani birlashtiruvchi `Append` (partitioned jadval, `UNION ALL`) esa `Parallel Append` bo'lishi mumkin: jarayonlar bolalar o'rtasida bo'linadi.

### Planner qachon parallel tanlaydi

Planner parallel plan'ni oddiy narx taqqoslashi bilan tanlaydi. Parallel plan'ga ikki narx qo'shiladi: `parallel_setup_cost` (default 1000): worker'larni ishga tushirish va dynamic shared memory sozlash uchun, va `parallel_tuple_cost` (default 0.1): worker'dan leader'ga o'tadigan har qator uchun. Qator ko'p o'tadigan plan (masalan filtrsiz katta natija) shu narx tufayli kam yutadi. Shuning uchun parallel query "ko'p o'qiydi, kam qaytaradi" so'rovlariga mos: katta agregatlar va selektiv filtrli skanlar.

Worker soni jadval hajmidan hisoblanadi (`allpaths.c`, `compute_parallel_worker`). Jadval `min_parallel_table_scan_size` (default 8MB) dan kichik bo'lsa parallel scan ko'rilmaydi. Undan katta bo'lsa 1 worker, har 3 baravar kattalashishda yana bittadan: 8MB dan 1, 24MB dan 2, 72MB dan 3, 216MB dan 4. Natija `max_parallel_workers_per_gather` (default 2) bilan qirqiladi. Indekslar uchun xuddi shu formula `min_parallel_index_scan_size` (default 512kB) bilan. Jadvalda `parallel_workers` reloption bo'lsa, hajmdan hisoblash o'rniga shu qiymat olinadi (0 bo'lsa parallel scan butunlay o'chadi).

### Worker'lar qayerdan keladi

Parallel worker'lar `max_worker_processes` (default 8) pool'idan olinadi, undan ichida `max_parallel_workers` (default 8) parallel so'rovlar uchun chegara, va har `Gather` uchun `max_parallel_workers_per_gather` (default 2). Pool'ni boshqa background worker'lar ham ishlatadi (masalan logical replication). Shuning uchun so'rov bajarilishda planner so'raganchalik worker bo'lmasligi mumkin: shunda leader mavjudlari bilan, hatto bittasiz ishlaydi. Worker'lar pool'da saqlanmaydi: har parallel so'rov uchun ishga tushiriladi va tugagach to'xtaydi. Shu sababli `parallel_setup_cost` real: qisqa so'rovda worker ishga tushirish vaqti yutuqdan oshadi.

## Chuqurroq: qachon parallel bo'lmaydi va parallel safety

Hujjat planner parallel plan'ni umuman tuzmaydigan holatlarni sanaydi: `max_parallel_workers_per_gather = 0`; server single-user rejimda (hujjat va `planner.c` buni talab qiladi: parallel plan faqat postmaster ostida; laboratoriya bunga qaramay `Gather` rejasini beradi, lekin worker ishga tusha olmaydi); so'rov ma'lumot yozsa yoki qator qulflasa (shu jumladan CTE ichida: `CREATE TABLE AS`, `SELECT INTO`, `CREATE MATERIALIZED VIEW` va `REFRESH MATERIALIZED VIEW` ichidagi SELECT istisno); so'rov to'xtatilishi mumkin bo'lsa (`DECLARE CURSOR`, plpgsql `FOR x IN query LOOP`); so'rovda `PARALLEL UNSAFE` funksiya bo'lsa; so'rov allaqachon parallel so'rov ichida (parallel worker chaqirgan funksiya ichidagi SQL) ishlayotgan bo'lsa. Bundan tashqari bajarilish paytida ham parallel'dan voz kechilishi mumkin: worker'lar yetmasa yoki klient `Execute` xabarini noldan boshqa fetch count bilan yuborsa (libpq buni qilmaydi).

Operatsiyalar uch toifaga bo'linadi: parallel safe (parallel bilan to'qnashmaydi), restricted (worker'da bajarilmaydi, lekin leader'da mumkin, shuning uchun `Gather` ostida emas, yuqorida bo'lishi mumkin) va unsafe (parallel query davomida umuman mumkin emas, so'rovda bo'lsa butun parallel o'chadi). Doim restricted: CTE scan, vaqtinchalik jadval scan, foreign table scan (FDW ruxsat bermasa) va korrelyatsiyalangan SubPlan. Sistema funksiyalarining ko'pi safe, lekin `nextval` unsafe, `random` va `pg_advisory_lock` restricted. Foydalanuvchi funksiyalari default'da unsafe: planner ularni tahlil qila olmaydi (bu to'xtash muammosiga teng, deydi hujjat). Funksiya yozsa, tranzaksiya holatini o'zgartirsa, sequence'ga tegsa yoki sessiya sozlamalarini doimiy o'zgartirsa, unsafe; vaqtinchalik jadval, kursor, prepared statement yoki backend-lokal holatga tegsa restricted bo'lishi kerak. Noto'g'ri `PARALLEL SAFE` belgisi noto'g'ri natija yoki xatoga olib keladi.

Yana bir muhim narx: har worker alohida jarayon, uning ta'siri sessiya bilan bir xil. Hujjat misol keltiradi: 4 worker bilan ishlagan so'rov worker'siz so'rovdan 5 baravargacha ko'p CPU, xotira va I/O olishi mumkin. `work_mem` kabi chegaralar har jarayonga alohida qo'llanadi (59-darsda).

## Misol: Gather ko'rinadi, worker yo'q

Birinchi blok sozlamalarni ko'rsatadi va uch to'siqni birma-bir olib tashlaydi. Laboratoriyada `max_parallel_workers_per_gather` va `max_worker_processes` 0, `min_parallel_table_scan_size` 1024 blok (8MB), `parallel_setup_cost` 1000, `parallel_tuple_cost` 0.1. Jadval `big` 3,9MB: avval hajm to'sig'i, keyin `parallel_setup_cost`.

```pg run
create table big (id int primary key, g int, v numeric);
insert into big select g, g % 100, g from generate_series(1, 90000) g;
analyze;

select name, setting, unit from pg_settings
where name in ('max_parallel_workers_per_gather', 'max_worker_processes', 'max_parallel_workers',
               'min_parallel_table_scan_size', 'parallel_setup_cost', 'parallel_tuple_cost')
order by name;
select pg_size_pretty(pg_table_size('big')) as big_size;

set max_parallel_workers_per_gather = 4;
explain select g, sum(v) from big group by g;

set min_parallel_table_scan_size = 0;
explain select g, sum(v) from big group by g;

set parallel_setup_cost = 0;
explain select g, sum(v) from big group by g;

explain (analyze, costs off, timing off, summary off, buffers off)
select g, sum(v) from big group by g;
```

```text
 name                            | setting | unit
---------------------------------+---------+------
 max_parallel_workers            | 0       | NULL
 max_parallel_workers_per_gather | 0       | NULL
 max_worker_processes            | 0       | NULL
 min_parallel_table_scan_size    | 1024    | 8kB
 parallel_setup_cost             | 1000    | NULL
 parallel_tuple_cost             | 0.1     | NULL
(6 rows)

 big_size
----------
 3928 kB
(1 row)

HashAggregate  (cost=1837.00..1838.25 rows=100 width=36)
  Group Key: g
  ->  Seq Scan on big  (cost=0.00..1387.00 rows=90000 width=10)

HashAggregate  (cost=1837.00..1838.25 rows=100 width=36)
  Group Key: g
  ->  Seq Scan on big  (cost=0.00..1387.00 rows=90000 width=10)

Finalize HashAggregate  (cost=868.75..870.00 rows=100 width=36)
  Group Key: g
  ->  Gather  (cost=824.50..865.75 rows=400 width=36)
        Workers Planned: 4
        ->  Partial HashAggregate  (cost=824.50..825.75 rows=100 width=36)
              Group Key: g
              ->  Parallel Seq Scan on big  (cost=0.00..712.00 rows=22500 width=10)

Finalize HashAggregate (actual rows=100.00 loops=1)
  Group Key: g
  Batches: 1  Memory Usage: 56kB
  ->  Gather (actual rows=100.00 loops=1)
        Workers Planned: 4
        Workers Launched: 0
        ->  Partial HashAggregate (actual rows=100.00 loops=1)
              Group Key: g
              Batches: 1  Memory Usage: 56kB
              ->  Parallel Seq Scan on big (actual rows=90000.00 loops=1)
```

Birinchi jadval laboratoriya sozlamalarini ko'rsatadi: worker'lar nol (real serverda default 2, 8 va 8). Faqat `max_parallel_workers_per_gather = 4` qo'yilganda reja serial, chunki jadval 3,9MB va 8MB chegarasidan kichik. `min_parallel_table_scan_size = 0` dan keyin ham serial (narx 1837.00): hajm to'sig'i yo'qoldi, lekin parallel plan `parallel_setup_cost = 1000` tufayli qimmat. `parallel_setup_cost = 0` bo'lgach `Gather` paydo bo'ladi: `Workers Planned: 4`, narx 868.75, `Partial HashAggregate` (har jarayon o'z guruhlari) va `Finalize HashAggregate` (leader). `Gather` ning narxi (824.50..865.75) ichida `parallel_tuple_cost` bor: 400 qator ko'chadi, har biri uchun 0.1 dan 40 narx birligi (865.75 - 825.75 = 40). Oxirgi rejada eng muhim satr: `Workers Launched: 0`. Laboratoriya single-user rejimda ishlaydi, worker pool'i yo'q, shuning uchun leader `Gather` ostidagi qismni o'zi bajardi va natija baribir to'g'ri chiqdi. Production'da xuddi shu ko'rinish worker'lar yetishmaganda paydo bo'ladi.

Ikkinchi blok `Gather Merge`, `Parallel Hash Join` va parallel safety'ni ko'rsatadi. Sozlamalar to'siqsiz. Uch funksiya bir xil hisoblaydi, lekin belgilari boshqa: default (unsafe), `parallel safe` va `parallel restricted`. Ularni plpgsql bilan yozamiz, chunki oddiy SQL funksiya inline qilinadi va belgi muhim bo'lmay qoladi.

```pg run
create table big (id int primary key, g int, v numeric);
insert into big select g, g % 100, g from generate_series(1, 90000) g;
create table small (g int primary key, name text);
insert into small select g, 'g' || g from generate_series(0, 99) g;
analyze;

set max_parallel_workers_per_gather = 4;
set min_parallel_table_scan_size = 0;
set parallel_setup_cost = 0;
set parallel_tuple_cost = 0;

create function f_unsafe(int) returns int language plpgsql as 'begin return $1 + 1; end';
create function f_safe(int) returns int language plpgsql parallel safe as 'begin return $1 + 1; end';
create function f_restricted(int) returns int language plpgsql parallel restricted as 'begin return $1 + 1; end';

explain (costs off) select * from big order by v desc limit 5;
explain (costs off) select s.name, count(*) from big b join small s on s.g = b.g group by s.name;
explain (costs off) select count(*) from big where f_unsafe(g) > 5;
explain (costs off) select count(*) from big where f_safe(g) > 5;
explain (costs off) select count(*) from big where f_restricted(g) > 5;
explain (costs off) select f_restricted(g), count(*) from big group by 1;
explain (costs off) select count(*) from big where random() < 0.5;

alter table big set (parallel_workers = 2);
explain (costs off) select count(*) from big;
alter table big set (parallel_workers = 0);
explain (costs off) select count(*) from big;
```

```text
Limit
  ->  Gather Merge
        Workers Planned: 4
        ->  Sort
              Sort Key: v DESC
              ->  Parallel Seq Scan on big

Finalize GroupAggregate
  Group Key: s.name
  ->  Gather Merge
        Workers Planned: 4
        ->  Sort
              Sort Key: s.name
              ->  Parallel Hash Join
                    Hash Cond: (b.g = s.g)
                    ->  Partial HashAggregate
                          Group Key: b.g
                          ->  Parallel Seq Scan on big b
                    ->  Parallel Hash
                          ->  Parallel Seq Scan on small s

Aggregate
  ->  Seq Scan on big
        Filter: (f_unsafe(g) > 5)

Finalize Aggregate
  ->  Gather
        Workers Planned: 4
        ->  Partial Aggregate
              ->  Parallel Seq Scan on big
                    Filter: (f_safe(g) > 5)

Aggregate
  ->  Seq Scan on big
        Filter: (f_restricted(g) > 5)

HashAggregate
  Group Key: f_restricted(g)
  ->  Gather
        Workers Planned: 4
        ->  Parallel Seq Scan on big

Aggregate
  ->  Seq Scan on big
        Filter: (random() < '0.5'::double precision)

Finalize Aggregate
  ->  Gather
        Workers Planned: 2
        ->  Partial Aggregate
              ->  Parallel Seq Scan on big

Aggregate
  ->  Seq Scan on big
```

`ORDER BY ... LIMIT` da har worker o'z qismini tartiblaydi, leader `Gather Merge` bilan tartibni saqlab birlashtiradi va `Limit` ni qo'llaydi. Join so'rovida `Parallel Hash Join`: ikkala tomon ham parallel skanlanadi va hash jadval birgalikda quriladi (`Parallel Hash`). Katta `big` jadvali join'dan oldin ham `Partial HashAggregate` bilan guruhlanib kichrayadi, `Finalize GroupAggregate` esa `Gather Merge` dan keyin natijani yakunlaydi. Funksiyalarda farq aniq. `f_unsafe` bo'lgan so'rov butunlay serial. `f_safe` bilan `Parallel Seq Scan` va filtr worker'larda bajariladi. `f_restricted` filtrda bo'lsa so'rov serial (restricted `Gather` ostida bo'la olmaydi), lekin `GROUP BY` ifodasida bo'lsa agregatsiya `Gather` dan yuqorida, leader'da hisoblanadi, jadval skani esa parallel qoladi. `random()` ham restricted: filtr serial. Oxirgi ikki reja `parallel_workers` reloption'ni ko'rsatadi: 2 qo'yilganda `Workers Planned: 2`, 0 da parallel scan butunlay yo'qoladi.

### Mashq: parallel plan to'siqlarini olib tashlash

Starter ikki so'rovni serial qoldirayotgan ikki to'siqni yaratadi: `PARALLEL UNSAFE` funksiya va `parallel_workers = 0` reloption. Narx sozlamalari allaqachon olib tashlangan. Funksiyani to'g'ri belgilang va reloption'ni olib tashlang.

```pg run
create table big (id int primary key, g int, v numeric);
insert into big select g, g % 100, g from generate_series(1, 60000) g;
create table archive (id int primary key, v int);
insert into archive select g, g % 10 from generate_series(1, 60000) g;
alter table archive set (parallel_workers = 0);
analyze;

create function score(x int) returns int language plpgsql as $$
begin
  return x * 2 + 1;
end $$;

create function plan_has_gather(q text) returns boolean language plpgsql as $$
declare r text;
begin
  execute 'explain (format json) ' || q into r;
  return r like '%"Node Type": "Gather"%';
end $$;

set max_parallel_workers_per_gather = 4;
set min_parallel_table_scan_size = 0;
set parallel_setup_cost = 0;
set parallel_tuple_cost = 0;

-- bu yerda funksiya va jadvalni tuzating:

select plan_has_gather('select count(*) from big where score(g) > 50') as big_gather,
       plan_has_gather('select count(*) from archive') as archive_gather;
```

```pg test
select 'score parallel safe' as test,
       (select proparallel from pg_proc where proname = 'score') = 's' as ok;
select 'score tanasi o''zgarmagan' as test,
       (select md5(prosrc) from pg_proc where proname = 'score')
         = md5(E'\nbegin\n  return x * 2 + 1;\nend ') as ok;
select 'big so''rovi Gather ishlatadi' as test,
       plan_has_gather('select count(*) from big where score(g) > 50') as ok;
select 'archive da parallel_workers reloption yo''q' as test,
       coalesce((select not (reloptions::text like '%parallel_workers%') from pg_class where relname = 'archive'), true) as ok;
select 'archive so''rovi Gather ishlatadi' as test,
       plan_has_gather('select count(*) from archive') as ok;
```

## Qachon qo'llamaslik kerak

- Qisqa OLTP so'rovlari uchun parallel query foydasiz. Worker ishga tushirish va qatorlarni leader'ga uzatish narxi (`parallel_setup_cost`, `parallel_tuple_cost`) bir necha millisekundlik so'rovda yutuqdan oshadi, planner ham bunday so'rovda parallel tanlamaydi. `parallel_setup_cost` ni nolga tushirish faqat tajriba uchun.
- Ko'p bir vaqtdagi hisobot so'rovlari bo'lsa, parallel query serverni to'ldirishi mumkin. Har worker alohida jarayon, `work_mem` esa har biriga alohida. 20 ta bir vaqtdagi so'rov x 4 worker = 80 qo'shimcha jarayon. OLTP va hisobot yuklamasi aralash bo'lsa `max_parallel_workers_per_gather` ni past tuting yoki parallel'ni faqat hisobot rollari uchun yoqing (`ALTER ROLE ... SET`).
- Funksiyani "tezlashsin" deb ko'r-ko'rona `PARALLEL SAFE` qilmang. Belgi sizning va'dangiz: funksiya yozsa, sequence'ga tegsa yoki sessiya holatiga tayansa, natija noto'g'ri yoki xato bo'ladi. Faqat argumentlaridan hisoblaydigan sof funksiyalar uchun.
- Parallel I/O-chegaralangan yoki kesh bilan to'liq ishlaydigan so'rovni sehrli tezlashtirmaydi: ko'p worker bir xil diskni o'qiydi. Foyda asosan CPU-og'ir so'rovlarda (katta filtr, agregat, hash) ko'rinadi.
- Prepared statement'larda, kursorlarda va ilova drayverlari qatorlarni chegaralab (`fetch count`) oladigan joyda parallel plan bajarilishda serial'ga tushishi mumkin: reja bor, lekin ishlamaydi.
- Laboratoriyadagi nol worker real serverni aks ettirmaydi: bu yerdagi `Gather` rejasi faqat planner qarorini ko'rsatadi, tezlashishni emas.

## Production'da

- `EXPLAIN (ANALYZE)` da `Workers Planned` va `Workers Launched` ni solishtiring. Kam ishga tushgan bo'lsa pool yetmayapti.
- `pg_stat_database.parallel_workers_to_launch` va `parallel_workers_launched` (baza bo'yicha) hamda `pg_stat_statements.parallel_workers_to_launch` va `parallel_workers_launched` (so'rov bo'yicha, 64-darsda) farqni uzoq muddat kuzatish uchun. Doimiy farq: `max_parallel_workers` va `max_worker_processes` ni oshiring yoki `max_parallel_workers_per_gather` ni kamaytiring.
- `pg_stat_activity` da `backend_type = 'parallel worker'` va `leader_pid` ustuni qaysi worker qaysi leader'ga tegishli ekanini ko'rsatadi.
- Sozlash tartibi: `max_worker_processes` (restart kerak) pool, `max_parallel_workers` parallel so'rovlar ulushi, `max_parallel_workers_per_gather` har so'rov chegarasi, kerak bo'lsa jadval bo'yicha `parallel_workers`. Hammasini birga o'zgartiring: hujjat shuni tavsiya qiladi.
- `debug_parallel_query` (default off) rejani majburan parallel qilib sinash uchun, ishlab chiqish vositasi sifatida. Production'da yoqmang.

## Xulosa

- Parallel query: leader va background worker'lar `Gather` yoki `Gather Merge` ostidagi partial plan'ni bajaradi, qatorlar shared memory navbatlari orqali leader'ga qaytadi.
- Planner parallel'ni narx bilan tanlaydi: `parallel_setup_cost` (1000), `parallel_tuple_cost` (0.1), jadval hajmi (`min_parallel_table_scan_size` 8MB, har 3 baravarda +1 worker, `max_parallel_workers_per_gather` bilan qirqiladi).
- Worker'lar umumiy pool'dan olinadi, shuning uchun ishga tushganlari rejalangandan kam (hatto nol) bo'lishi mumkin. Farqni `Workers Planned/Launched` va `pg_stat_database` ko'rsatadi.
- Yozuvchi so'rov, kursor va `PARALLEL UNSAFE` funksiya parallel'ni o'chiradi; restricted operatsiyalar leader'da qoladi. Foydalanuvchi funksiyalari default'da unsafe, belgini mas'uliyat bilan qo'ying.
- Resurs chegaralari (`work_mem`) har worker'ga alohida: parallel so'rov ko'p resurs oladi, shuning uchun `max_parallel_workers_per_gather` ni yuklamaga qarab tanlang.
- Keyingi dars: subquery, CTE va pull-up: planner so'rovni qanday qayta yozadi.
