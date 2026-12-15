---
n: 3
slug: xotira
title: "Xotira: shared memory, shared_buffers, work_mem, maintenance_work_mem"
summary: "PostgreSQL xotirasi ikki xil: server ishga tushganda belgilanadigan umumiy shared memory (shared_buffers, WAL buffer'lar, lock jadvallari) va har backend'ning lokal xotirasi (work_mem, maintenance_work_mem, temp_buffers). work_mem chegara, zaxira emas va har operatsiyaga alohida; oshganda sort va hash vaqtinchalik fayllarga to'kiladi (external merge, Batches), ortiqcha qo'yilsa OOM killer serverni to'xtatadi. pg_shmem_allocations, pg_backend_memory_contexts va EXPLAIN ANALYZE orqali isbot."
duration: 55
sources:
  - id: pg-resources
    note: "Resource Consumption bo'limi: shared_buffers (default 128MB, faqat server startida, dedicated server uchun RAM'ning 25% dan boshlash), work_mem (default 4MB, har operatsiya uchun, hash uchun hash_mem_multiplier ko'paytiriladi), maintenance_work_mem (64MB), autovacuum_work_mem, temp_buffers (8MB), logical_decoding_work_mem"
  - id: rogov
    note: "Xotira va buffer cache haqidagi qismlar (PostgreSQL 14 bo'yicha) umumiy tasavvur uchun fon; bu darsdagi har bir parametr, default va natija 19 hujjati, manba kodi (lock.c, xlog.c, mmgr/README) va laboratoriya bilan qayta tekshirilgan"
  - id: suzuki
    note: "Xotira arxitekturasi bo'limi: backend'ning lokal xotirasi va umumiy xotira ajratilishi, memory context g'oyasi; tafsilotlar 19 manba kodiga qarab tekshirilgan"
quiz:
  - q: "Serverda max_connections = 300 va work_mem = 256MB. Odatdagi hisobot so'rovida to'rtta sort va hash operatsiyasi bor. Eng yomon holatda hamma ulanish shunday so'rov ishlatsa, work_mem bilan bog'liq umumiy xotira sarfi nechaga yaqinlashadi?"
    options:
      - "256 MB: work_mem butun serverga bitta umumiy chegara"
      - "300 x 256 MB = 75 GB: chegara har ulanishga berilgan, lekin so'rovdagi operatsiyalar soniga ko'paytirilmaydi"
      - "300 x 4 x 256 MB gacha (300 GB atrofida): chegara har operatsiyaga va har backend'ga alohida, hash'lar uchun hash_mem_multiplier ham ko'paytiradi"
      - "Faqat shared_buffers hajmigacha, chunki work_mem shared memory'dan olinadi"
    answer: 2
    explain: "work_mem sort yoki hash operatsiyasi uchun chegara; murakkab so'rovda bir nechta operatsiya bir vaqtda xotira oladi, har ulanish esa alohida jarayon. Hash operatsiyalarining chegarasi esa work_mem x hash_mem_multiplier (default 2.0). Shared memory'dan olinmaydi: work_mem backend'ning lokal xotirasi."
  - q: "`explain analyze` rejasida `Sort Method: external merge  Disk: 3384kB` chiqdi, `work_mem` esa default (4MB). Nima bo'lgan va eng aniq yechim qaysi?"
    options:
      - "Sort kerakli xotirani ololmadi va natijani vaqtinchalik fayllarga yozdi; bu so'rov uchun work_mem'ni oshirish (SET yoki SET LOCAL) yoki so'rovni kamaytirish (LIMIT, indeks) kerak"
      - "Disk to'lib ketgan, shuning uchun shared_buffers'ni oshirish kerak"
      - "Indeks yo'q, shuning uchun planner external merge tanladi: CREATE INDEX hamma narsani hal qiladi"
      - "Sort muvaffaqiyatli bajarildi va bu yaxshi belgi: external merge quicksort'dan tezroq"
    answer: 0
    explain: "external merge sort uchun ajratilgan work_mem yetmaganini va ma'lumot vaqtinchalik faylga to'kilganini bildiradi. Yechimlar: shu so'rov uchun work_mem'ni oshirish, yoki sort'ni umuman kerak qilmaslik (mos indeks, LIMIT bilan top-N heapsort). shared_buffers sort xotirasiga aloqasiz. Planner bu usulni tanlamaydi: u ijro vaqtida xotira yetmagani uchun yuzaga keladi."
  - q: "Laboratoriyada `Buffer Blocks` ning size'i aynan `shared_buffers` ga teng, `shared_memory_size` esa undan katta (147MB, 128MB emas). Nega?"
    options:
      - "shared_memory_size xato hisoblanadi va ishonib bo'lmaydi"
      - "Qolgan qismni work_mem'lar egallaydi"
      - "Asosiy shared memory'da bufer'lardan tashqari WAL buffer'lar, lock jadvallari va boshqa umumiy tuzilmalar ham bor"
      - "Qolgan qism operatsion tizimning disk keshi uchun zaxira"
    answer: 2
    explain: "Shared memory bitta katta maydon, uning eng katta qismi sahifalar keshi (Buffer Blocks), lekin XLOG Ctl (WAL buffer'lar), LOCK hash va PROCLOCK hash (lock jadvallari) va boshqa tuzilmalar ham uning ichida (pg_shmem_allocations ularni ro'yxatlaydi). work_mem lokal xotira va shared memory'ga kirmaydi; OS keshi PostgreSQL xotirasi emas."
  - q: "Mijoz ilovasi har ulanishda `SET maintenance_work_mem = '2GB'` bajaradi (CREATE INDEX tez bo'lsin deb), lekin shu ulanishlar odatiy so'rovlar ham ishlatadi. Bu qarorning asosiy xavfi nima?"
    options:
      - "Hech qanday xavf yo'q: maintenance_work_mem faqat CREATE INDEX paytida ajratiladi va boshqa vaqt xotira olmaydi, shuning uchun u har ulanishga qo'yilsa ham xavfsiz"
      - "maintenance_work_mem work_mem'ni almashtiradi va oddiy so'rovlar sekinlashadi"
      - "SET faqat superuser uchun ishlaydi"
      - "Qiymat chegara, zaxira emas, lekin ko'p ulanishda bir vaqtda katta VACUUM, CREATE INDEX yoki ADD FOREIGN KEY bajarilsa, har biri 2 GB gacha oladi; bundan tashqari autovacuum har worker uchun shuncha xotira ishlatishi mumkin (autovacuum_work_mem bilan cheklanadi)"
    answer: 3
    explain: "maintenance_work_mem ning contexti user, uni sessiya o'zgartira oladi va sessiyada bir vaqtda bitta maintenance buyrug'i ishlaydi. Ammo bunday buyruqlar bir nechta sessiyada parallel bajarilsa yig'indi katta bo'ladi, autovacuum esa autovacuum_max_workers marta shuncha xotira olishi mumkin (agar autovacuum_work_mem o'rnatilmagan bo'lsa). Birinchi variant 'chegara' va 'ajratish' ni aralashtiradi."
  - q: "Hash aggregate rejasida `Batches: 5  Memory Usage: 125kB  Disk Usage: 1680kB` ko'rindi (work_mem = 64kB, hash_mem_multiplier = 2.0). `hash_mem_multiplier = 1.0` qilinsa nima o'zgardi (laboratoriyada)?"
    options:
      - "Hech narsa: ko'paytiruvchi faqat sort'larga ta'sir qiladi"
      - "Hash uchun ruxsat etilgan xotira kamaydi: Memory Usage 88kB bo'ldi, diskka to'kilgan hajm esa 1680kB dan 3536kB ga oshdi"
      - "Batches 1 bo'ldi va hamma narsa xotirada hisoblandi"
      - "Planner HashAggregate o'rniga GroupAggregate tanladi"
    answer: 1
    explain: "Hash operatsiyasining chegarasi work_mem x hash_mem_multiplier. Ko'paytiruvchi kamaygach hash jadvaliga kamroq xotira berildi, shuning uchun ko'proq ma'lumot partiyalarga bo'linib diskka to'kildi. Ko'paytiruvchi hash operatsiyalariga ta'sir qiladi, sort'larga emas. Rejaning turi esa o'zgarmadi."
  - q: "Production serverda Linux OOM killer postgres jarayonlaridan birini o'ldirdi. restart_after_crash o'zgartirilmagan. Mijozlar nimani ko'radi va hujjat qanday choralarni tavsiya etadi?"
    options:
      - "Faqat o'sha ulanish uziladi; choralar kerak emas"
      - "Hamma ulanishlar uziladi va server o'zini qayta initsializatsiya qiladi (o'ldirilgan jarayon umumiy xotirani buzgan bo'lishi mumkin); chora: shared_buffers, work_mem, hash_mem_multiplier va max_connections'ni kamaytirish, kerak bo'lsa pooler qo'yish, vm.overcommit_memory=2"
      - "Server doim butunlay to'xtaydi va faqat qo'lda ishga tushiriladi; chora: swap'ni o'chirish"
      - "Postgres o'ldirilgan jarayonni qayta tug'diradi, mijoz hech narsa sezmaydi; chora: OOM killer'ni butunlay o'chirish"
    answer: 1
    explain: "Hujjatga ko'ra bola jarayon o'ldirilsa, PostgreSQL odatda qolgan hamma ulanishni uzadi va (restart_after_crash yoqiq bo'lsa) o'zini tiklaydi. Xotirani kamaytirish uchun hujjat shared_buffers, work_mem, hash_mem_multiplier, max_connections va tashqi pooler'ni, kernel tomonidan vm.overcommit_memory=2 va postmaster uchun oom_score_adj = -1000 ni ko'rsatadi. Swap'ni ko'paytirish yordam beradi, o'chirish emas."
task:
  title: "work_mem va sort usuli"
  prompt: |
    Boshlang'ich kod `events` jadvalini (30000 qator) yaratadi va `sort_method(wm text)` funksiyasini beradi. Funksiya `select * from events order by payload` so'rovi `work_mem = wm` bo'lganda qanday sort usuli bilan bajarilishini qaytarishi kerak: `quicksort` (xotirada) yoki `external merge` (diskka to'kilgan). Hozir u noto'g'ri ishlaydi.

    Funksiyani to'g'rilang:

    - berilgan `wm` qiymati haqiqatan `work_mem` ga o'rnatilsin (qattiq yozilgan `'4MB'` emas);
    - o'rnatish faqat joriy tranzaksiya uchun bo'lsin, ya'ni sessiyaning keyingi so'rovlariga ta'sir qilmasin;
    - funksiya `Sort Method` qiymatini qaytarsin (tugun turini emas).

    Natija: `sort_method('64kB')` = `external merge`, `sort_method('8MB')` = `quicksort`. Tekshiruv bu ikki chaqiriq, `4MB` (default) va `64MB` chaqiruvlari hamda sessiyada `work_mem` o'zgarmaganini tekshiradi.
  lang: sql
  starter: |
    create table events (id int primary key, user_id int, payload text);
    insert into events
    select g, g % 1000, md5(g::text) || md5((g * 7)::text) || md5((g * 13)::text)
    from generate_series(1, 30000) g;
    analyze events;

    create function sort_method(wm text) returns text language plpgsql as $$
    declare plan json;
    begin
      perform set_config('work_mem', '4MB', false);
      execute 'explain (analyze, format json, costs off, timing off, summary off, buffers off)
               select * from events order by payload' into plan;
      return plan->0->'Plan'->>'Node Type';
    end $$;

    select sort_method('64kB') as small, sort_method('8MB') as big;
  solution: |
    create table events (id int primary key, user_id int, payload text);
    insert into events
    select g, g % 1000, md5(g::text) || md5((g * 7)::text) || md5((g * 13)::text)
    from generate_series(1, 30000) g;
    analyze events;

    create function sort_method(wm text) returns text language plpgsql as $$
    declare plan json;
    begin
      perform set_config('work_mem', wm, true);
      execute 'explain (analyze, format json, costs off, timing off, summary off, buffers off)
               select * from events order by payload' into plan;
      return plan->0->'Plan'->>'Sort Method';
    end $$;

    select sort_method('64kB') as small, sort_method('8MB') as big;
  solutionNotes: |
    - `set_config(name, value, is_local)` ning uchinchi argumenti `true` bo'lsa o'zgarish faqat joriy tranzaksiya oxirigacha amal qiladi (`SET LOCAL` kabi). `false` bo'lsa sessiya oxirigacha qoladi va keyingi so'rovlarning `work_mem` iga ta'sir qiladi. Starter'da ham qiymat qattiq yozilgan, ham `false`.
    - EXPLAIN'ning JSON natijasida eng yuqori tugun `Sort`, uning `Sort Method` maydoni `quicksort`, `top-N heapsort` yoki `external merge` bo'ladi. `Node Type` esa har doim `Sort` qaytaradi, shuning uchun starter usulni ko'rsata olmaydi.
    - Jadval 30000 qator, saralanadigan ma'lumot 4519 kB atrofida: default 4MB yetmaydi (external merge), 8MB yetadi (quicksort). Aniq chegara ma'lumot hajmiga bog'liq, shuning uchun u qiymatlarni o'lchab topiladi, taxmin qilinmaydi.
    - Real loyihada ham og'ir hisobotlar uchun `work_mem` ni global emas, aynan shu so'rov yoki tranzaksiya uchun (`SET LOCAL`) oshirish xavfsizroq.
  checklist:
    - "`wm` argumenti `set_config` ga uzatilgan, `'4MB'` qattiq yozilmagan"
    - "`set_config` uchinchi argumenti `true`: sessiyada `work_mem` o'zgarmaydi"
    - "Funksiya `plan->0->'Plan'->>'Sort Method'` ni qaytaradi"
    - "`sort_method('64kB')` = external merge, `sort_method('8MB')` = quicksort"
---

## Muammo

Hisobot endpoint'i sekin va log'da shunday qator: `temporary file: path "base/pgsql_tmp/...", size ...`. Bir kishi `work_mem` ni 4MB dan 256MB ga ko'taradi, hisobot tezlashadi. Ikki hafta o'tib server tunda to'xtaydi: `dmesg` da `Out of Memory: Killed process (postgres)`, ilovada esa hamma ulanishlar uzilgan. Hisob oddiy: `max_connections` 300, har hisobot so'rovida to'rtta sort va hash tuguni bo'lsa, eng yomon holat 300 x 4 x 256 MB, ya'ni yuzlab gigabayt.

Ikki xato bor va ikkalasi bir xil o'rinli. Xotira kam bo'lsa, so'rov sort va hash ma'lumotini diskka to'kadi va sekinlashadi. Xotira ko'p va noto'g'ri joyga berilgan bo'lsa, server xotirasi tugaydi. To'g'ri qaror uchun PostgreSQL xotirasi qanday bo'linishini bilish kerak: nima server ishga tushganda bir marta belgilanadi, nima har backend'ga alohida beriladi va "chegara" so'zi nimani anglatadi. 1-darsda umumiy rasm berilgan edi, bu darsda har bir qismni raqamlar va laboratoriya bilan ochamiz.

## Asosiy g'oya

### Umumiy xotira: ishga tushganda belgilanadi

Server ishga tushganda postmaster bitta katta umumiy xotira maydonini yaratadi (`shared_memory_type`, Linux'da default `mmap`) va barcha jarayonlar uni ko'radi. Hajmi o'sha paytda hisoblanadi va keyin o'zgarmaydi. Ichida:

- **shared buffers**: jadval va indeks sahifalarining keshi. Hajmini `shared_buffers` belgilaydi: default 128MB (initdb paytida yadro cheklovi tufayli kam bo'lishi mumkin), eng kamida 128kB, contexti `postmaster`, ya'ni o'zgartirish uchun restart kerak. Hujjat dedicated serverda (1 GB va undan ko'p RAM) RAM'ning 25 foizidan boshlashni tavsiya qiladi va 40 foizdan ortig'i kamdan-kam foyda beradi deydi: PostgreSQL operatsion tizimning keshiga ham tayanadi (14- va 15-darslarda);
- **WAL buffer'lar**: hali diskka yozilmagan WAL yozuvlari. `wal_buffers` default `-1`: `shared_buffers` ning 1/32 qismi, lekin kamida 64kB va ko'pi bilan bitta WAL segment (odatda 16MB) (73-darsda);
- **lock jadvallari**: ob'ekt qulflari uchun umumiy jadval. Hajmi `max_locks_per_transaction` x (backend'lar soni + `max_prepared_transactions`) bilan belgilanadi (manba kodida `NLOCKENTS()`). Shuning uchun `max_connections` ni oshirish umumiy xotirani ham oshiradi;
- boshqa tuzilmalar: jarayonlar ro'yxati, tranzaksiya holati keshlari va hokazo.

`huge_pages` (default `try`) shu asosiy maydon uchun katta xotira sahifalarini so'raydi: sahifa jadvallari kichrayadi, CPU xotirani boshqarishga kam vaqt sarflaydi. Dinamik umumiy xotira (DSM, `dynamic_shared_memory_type`) alohida mexanizm va asosiy maydonga kirmaydi.

### Lokal xotira: har backend o'ziniki

Har backend jarayoni (1-darsda) o'z xotirasini oladi. Eng muhim chegaralar:

| Parametr | Default | Nima uchun | Context |
|---|---|---|---|
| `work_mem` | 4MB | har sort yoki hash operatsiyasi uchun | user |
| `hash_mem_multiplier` | 2.0 | hash operatsiyasi chegarasi = `work_mem` x shu qiymat | user |
| `maintenance_work_mem` | 64MB | VACUUM, CREATE INDEX, ADD FOREIGN KEY | user |
| `autovacuum_work_mem` | -1 | autovacuum worker; -1 bo'lsa `maintenance_work_mem` | sighup |
| `temp_buffers` | 8MB | faqat vaqtinchalik jadvallar buffer'lari, sessiya uchun | user |
| `logical_decoding_work_mem` | 64MB | logical decoding (86-darsda) | user |

Qiymatlarning default'lari hujjatdan, context'lar esa laboratoriyadan (`pg_settings`) olingan.

`work_mem` haqida uchta fakt tushunilishi kerak. Birinchisi, bu chegara, zaxira emas: operatsiya ma'lumotga qancha kerak bo'lsa shuncha oladi va faqat chegaradan oshganda diskka to'kiladi. Ikkinchisi, chegara har operatsiyaga beriladi: sort `ORDER BY`, `DISTINCT` va merge join uchun, hash esa hash join, hash aggregate, memoize va `IN` subquery uchun ishlatiladi. Bitta so'rovda ular ko'p bo'lishi mumkin va hammasi bir vaqtda xotira oladi. Uchinchisi, hash operatsiyalarida chegara `work_mem` x `hash_mem_multiplier`: hash sort'ga qaraganda xotira yetishmasligiga sezgirroq, shuning uchun unga default'da ikki baravar beriladi.

`temp_buffers` faqat vaqtinchalik jadvallar uchun, ularni faqat birinchi vaqtinchalik jadval ishlatilishidan oldin o'zgartirish mumkin. `effective_cache_size` esa (default 4GB) xotira ajratmaydi: u planner'ga disk keshi qancha deb taxmin qilishni aytadi va indeks tanloviga ta'sir qiladi (52-darsda).

### Memory context: xotira umri bilan boshqariladi

Backend ichida xotira `malloc` bilan emas, memory context'lar orqali beriladi (`palloc`). Har context ma'lum umr uchun: butun jarayon, tranzaksiya, so'rov yoki bitta qatorning qayta ishlanishi. Context'ni bir zarb bilan tozalab, ichidagi hamma narsani qaytarish mumkin. Shu sababli tranzaksiya yoki so'rov tugaganda unga tegishli vaqtinchalik xotira kafolatli bo'shaydi, alohida `free` kerak emas. Context'lar daraxt hosil qiladi: ildizi `TopMemoryContext`. Hozirgi backend'ning context'lari `pg_backend_memory_contexts` view'sida.

## Chuqurroq: to'kilish va xotira tugashi

Chegaradan oshganda nima bo'lishi operatsiyaga bog'liq:

- **Sort**: ma'lumot sig'sa `quicksort` xotirada; `LIMIT` bo'lsa `top-N heapsort` faqat kerakli qatorlarni ushlaydi; sig'masa `external merge`: ma'lumot vaqtinchalik fayllarga saralangan bo'laklar sifatida yoziladi va keyin birlashtiriladi (`Disk: ...kB`).
- **Hash join va hash aggregate**: ma'lumot partiyalarga (`Batches`) bo'linadi va xotiraga sig'magan partiyalar diskka yoziladi, keyin navbat bilan qayta ishlanadi (`Disk Usage`).
- Vaqtinchalik fayllar `pgsql_tmp` katalogida; `log_temp_files` (default `-1`, o'chiq) ularni fayl o'chirilganda log'ga yozadi, `0` hammasini yozadi. `temp_file_limit` (default `-1`, cheksiz) jarayonning vaqtinchalik fayllari uchun disk chegarasini qo'yadi va oshirgan tranzaksiya bekor qilinadi.

Hajmning ikkinchi chegarasi tashqarida. Hujjat Linux'da standart xotira siyosatini PostgreSQL uchun optimal emas deydi: tizimda virtual xotira tugasa yadro postmaster'ni ham o'ldirishi mumkin. Agar bola jarayon o'ldirilsa, PostgreSQL odatda qolgan hamma ulanishni uzadi va (`restart_after_crash` yoqiq bo'lsa) o'zini tiklaydi. Hujjatning tavsiyalari: xotirani kamaytirish (`shared_buffers`, `work_mem`, `hash_mem_multiplier`), ulanishlarni cheklash va tashqi pooler ishlatish (93-darsda), `vm.overcommit_memory=2` va postmaster uchun `oom_score_adj` = -1000.

`maintenance_work_mem` bir sessiyada bir vaqtda faqat bitta maintenance buyrug'i ishlatadi, shuning uchun uni `work_mem` dan ancha katta qilish xavfsiz. Lekin autovacuum ishlaganda har worker shuncha xotira olishi mumkin, shuning uchun `autovacuum_work_mem` bilan alohida cheklash foydali. Parallel `CREATE INDEX` (B-tree, GIN, BRIN) da `maintenance_work_mem` butun build uchun umumiy chegara, har worker uchun alohida emas, va parallel worker'larning har biriga kamida 32MB ulush kerak.

## Misol: xotirani laboratoriyada o'lchaymiz

Avval umumiy xotira. `pg_settings` sozlamalar va ularning contexti; `pg_shmem_allocations` asosiy maydondagi allocation'lar.

```pg run
select name, setting, unit, boot_val, context
from pg_settings
where name in ('shared_buffers', 'wal_buffers', 'max_connections', 'max_locks_per_transaction', 'huge_pages', 'shared_memory_type')
order by name;

select current_setting('shared_buffers') as shared_buffers,
       current_setting('shared_memory_size') as shared_memory_size;

select name, size, size = pg_size_bytes(current_setting('shared_buffers')) as teng_shared_buffers
from pg_shmem_allocations
where name in ('Buffer Blocks', 'XLOG Ctl', 'LOCK hash', 'PROCLOCK hash')
order by size desc;
```

```text
 name                      | setting | unit | boot_val | context
---------------------------+---------+------+----------+------------
 huge_pages                | try     | NULL | try      | postmaster
 max_connections           | 100     | NULL | 100      | postmaster
 max_locks_per_transaction | 128     | NULL | 128      | postmaster
 shared_buffers            | 16384   | 8kB  | 16384    | postmaster
 shared_memory_type        | mmap    | NULL | mmap     | postmaster
 wal_buffers               | 512     | 8kB  | -1       | postmaster
(6 rows)

 shared_buffers | shared_memory_size
----------------+--------------------
 128MB          | 147MB
(1 row)

 name          | size      | teng_shared_buffers
---------------+-----------+---------------------
 Buffer Blocks | 134217728 | t
 XLOG Ctl      | 4208192   | f
 LOCK hash     | 2430152   | f
 PROCLOCK hash | 1707432   | f
(4 rows)
```

`wal_buffers` ning `boot_val` i `-1` (avtomatik), joriy qiymat esa 512 blok x 8kB = 4MB: aynan 128MB ning 1/32 qismi. `Buffer Blocks` hajmi `shared_buffers` ga baytma-bayt teng, `shared_memory_size` esa 147MB: farq WAL buffer'lar (`XLOG Ctl`), lock jadvallari (`LOCK hash`, `PROCLOCK hash`) va boshqa tuzilmalar hissasi. Barcha context'lar `postmaster`: bular restartsiz o'zgarmaydi.

Lokal sozlamalar va ularning contexti:

```pg run
select name, setting, unit, context
from pg_settings
where name in ('work_mem', 'hash_mem_multiplier', 'maintenance_work_mem', 'autovacuum_work_mem', 'temp_buffers',
               'logical_decoding_work_mem', 'effective_cache_size', 'max_stack_depth')
order by name;

select level, name, type
from pg_backend_memory_contexts
where name in ('TopMemoryContext', 'CacheMemoryContext', 'TopTransactionContext', 'MessageContext', 'ErrorContext')
order by level, name;
```

```text
 name                      | setting | unit | context
---------------------------+---------+------+-----------
 autovacuum_work_mem       | -1      | kB   | sighup
 effective_cache_size      | 524288  | 8kB  | user
 hash_mem_multiplier       | 2       | NULL | user
 logical_decoding_work_mem | 65536   | kB   | user
 maintenance_work_mem      | 65536   | kB   | user
 max_stack_depth           | 2048    | kB   | superuser
 temp_buffers              | 1024    | 8kB  | user
 work_mem                  | 4096    | kB   | user
(8 rows)

 level | name                  | type
-------+-----------------------+----------
 1     | TopMemoryContext      | AllocSet
 2     | CacheMemoryContext    | AllocSet
 2     | ErrorContext          | AllocSet
 2     | MessageContext        | AllocSet
 2     | TopTransactionContext | AllocSet
(5 rows)
```

`work_mem`, `hash_mem_multiplier`, `maintenance_work_mem`, `temp_buffers` va `effective_cache_size` contexti `user`: sessiya o'zi o'zgartiradi. `autovacuum_work_mem` `sighup`: faqat konfiguratsiyada. `max_stack_depth` `superuser`. Context'lar daraxti `TopMemoryContext` (1-daraja) dan boshlanadi; `CacheMemoryContext` katalog keshlari uchun, `TopTransactionContext` tranzaksiya umri uchun, `MessageContext` so'rov xabari umri uchun. Hammasi bitta turda (`AllocSet`).

Endi `work_mem` ta'siri. 30000 qatorli jadvalni yaratib, uchta sort va ikki hash aggregate'ni solishtiramiz.

```pg run
create table events (id int primary key, user_id int, payload text);
insert into events
select g, g % 1000, md5(g::text) || md5((g * 7)::text) || md5((g * 13)::text)
from generate_series(1, 30000) g;
analyze events;

show work_mem;

explain (analyze, costs off, timing off, summary off, buffers off)
select * from events order by payload;

set work_mem = '8MB';

explain (analyze, costs off, timing off, summary off, buffers off)
select * from events order by payload;

explain (analyze, costs off, timing off, summary off, buffers off)
select * from events order by payload limit 10;

set work_mem = '64kB';
set hash_mem_multiplier = 1.0;

explain (analyze, costs off, timing off, summary off, buffers off)
select user_id, count(*), sum(length(payload)) from events group by user_id;

set hash_mem_multiplier = 2.0;

explain (analyze, costs off, timing off, summary off, buffers off)
select user_id, count(*), sum(length(payload)) from events group by user_id;

reset work_mem;
reset hash_mem_multiplier;

explain (analyze, costs off, timing off, summary off, buffers off)
select user_id, count(*), sum(length(payload)) from events group by user_id;
```

```text
 work_mem
----------
 4MB
(1 row)

Sort (actual rows=30000.00 loops=1)
  Sort Key: payload
  Sort Method: external merge  Disk: 3384kB
  ->  Seq Scan on events (actual rows=30000.00 loops=1)

Sort (actual rows=30000.00 loops=1)
  Sort Key: payload
  Sort Method: quicksort  Memory: 4519kB
  ->  Seq Scan on events (actual rows=30000.00 loops=1)

Limit (actual rows=10.00 loops=1)
  ->  Sort (actual rows=10.00 loops=1)
        Sort Key: payload
        Sort Method: top-N heapsort  Memory: 27kB
        ->  Seq Scan on events (actual rows=30000.00 loops=1)

HashAggregate (actual rows=1000.00 loops=1)
  Group Key: user_id
  Batches: 5  Memory Usage: 88kB  Disk Usage: 3536kB
  ->  Seq Scan on events (actual rows=30000.00 loops=1)

HashAggregate (actual rows=1000.00 loops=1)
  Group Key: user_id
  Batches: 5  Memory Usage: 125kB  Disk Usage: 1680kB
  ->  Seq Scan on events (actual rows=30000.00 loops=1)

HashAggregate (actual rows=1000.00 loops=1)
  Group Key: user_id
  Batches: 1  Memory Usage: 113kB
  ->  Seq Scan on events (actual rows=30000.00 loops=1)
```

Birinchi sort default 4MB bilan `external merge`, `Disk: 3384kB`: saralanadigan ma'lumot xotiraga sig'madi. 8MB da xuddi shu so'rov `quicksort` va `Memory: 4519kB`: ma'lumotning xotiradagi hajmi 4519kB, shuning uchun chegara 4MB dan oshishi kerak edi. `LIMIT 10` bilan `top-N heapsort` atigi `Memory: 27kB` oladi va qolgan 29990 qatorni saqlamaydi: eng arzon "ko'proq xotira" bu umuman xotira kerak qilmaslik. Hash aggregate'da `work_mem = 64kB` va `hash_mem_multiplier = 1.0` bilan `Batches: 5`, `Disk Usage: 3536kB`. Ko'paytiruvchi 2.0 bo'lganda hash uchun xotira ikki baravar: `Memory Usage` 88kB dan 125kB ga ko'tarildi, diskka to'kilgan hajm 1680kB ga tushdi. Default `work_mem` (4MB) bilan hash jadvali 113kB bo'lib `Batches: 1` ga sig'adi: to'kilish yo'q. Hash jadvalining xotira hisobi chegaradan biroz oshishi mumkin (88kB > 64kB), shuning uchun `Memory Usage` ni qat'iy qopqon deb o'qimang, to'kilish va `Batches` ga qarang.

### Mashq: work_mem va sort usuli

Starter'dagi `sort_method` funksiyasi berilgan `wm` ni e'tiborsiz qoldiradi (qattiq `'4MB'`), sozlamani sessiyaga qoldirib ketadi va `Sort Method` o'rniga tugun turini qaytaradi. Uchalasini to'g'rilang.

```pg run
create table events (id int primary key, user_id int, payload text);
insert into events
select g, g % 1000, md5(g::text) || md5((g * 7)::text) || md5((g * 13)::text)
from generate_series(1, 30000) g;
analyze events;

create function sort_method(wm text) returns text language plpgsql as $$
declare plan json;
begin
  perform set_config('work_mem', '4MB', false);
  execute 'explain (analyze, format json, costs off, timing off, summary off, buffers off)
           select * from events order by payload' into plan;
  return plan->0->'Plan'->>'Node Type';
end $$;

select sort_method('64kB') as small, sort_method('8MB') as big;
```

```pg test
select 'sort_method funksiyasi bor' as test,
       exists (select 1 from pg_proc where proname = 'sort_method') as ok;
select '64kB da external merge' as test,
       sort_method('64kB') = 'external merge' as ok;
select '8MB da quicksort' as test,
       sort_method('8MB') = 'quicksort' as ok;
select 'default 4MB sig''dirmaydi' as test,
       sort_method('4MB') = 'external merge' as ok;
select '64MB da quicksort' as test,
       sort_method('64MB') = 'quicksort' as ok;
select 'sessiyada work_mem o''zgarmagan' as test,
       current_setting('work_mem') = '4MB' as ok;
```

## Qachon qo'llamaslik kerak

- `work_mem` ni global katta qilmang. Chegara har operatsiyaga va har backend'ga alohida, shuning uchun to'g'ri hisob: ulanishlar soni x so'rovdagi operatsiyalar x `work_mem` (hash'lar uchun x `hash_mem_multiplier`). Aksariyat so'rovlar bu chegaraga yaqinlashmaydi, lekin hisobot va analitika yaqinlashadi. Ularga alohida rol (`ALTER ROLE reporting SET work_mem = '128MB'`) yoki tranzaksiya ichida `SET LOCAL work_mem` yaxshiroq.
- `shared_buffers` ni "qancha ko'p bo'lsa shuncha yaxshi" deb oshirmang. Hujjatga ko'ra 40 foizdan ortig'i kamdan-kam foyda beradi, katta qiymatlar odatda `max_wal_size` ni ham oshirishni talab qiladi, qolgan RAM esa operatsion tizim keshi va lokal xotira uchun kerak.
- `hash_mem_multiplier` ni yoki `work_mem` ni oshirishdan oldin to'kilish sababini toping. Ko'pincha to'kilish sort kerak bo'lmaydigan yaxshiroq indeks yoki so'rovni qayta yozish bilan yo'qoladi. Hujjat to'kilish tez-tez takrorlanadigan va `work_mem` ni oshirish xotira bosimini keltirib chiqaradigan muhitlarda `hash_mem_multiplier` ni 2.0 dan oshirishni taklif qiladi.
- `maintenance_work_mem` ni juda katta default qilib qo'ymang: autovacuum har worker uchun shuncha xotira olishi mumkin. Avtomatik jarayonlar uchun `autovacuum_work_mem` ni alohida qo'ying.
- Laboratoriyadagi byte va kB qiymatlar shu jadval va shu PGlite uchun. Real serverda tuple hajmi, bir qatorning xotiradagi o'lchami va sort'ning xotira hisobi shu laboratoriyadan farq qilishi mumkin: o'z so'rovingizda `EXPLAIN (ANALYZE)` bilan o'lchang.

## Production'da

- `EXPLAIN (ANALYZE)` da `Sort Method: external merge`, `Batches` > 1 va `Disk Usage` ni qidiring: bu aniq to'kilish belgisi.
- `log_temp_files = 0` yoki ma'lum chegara (masalan `10MB`) bilan vaqtinchalik fayllarni log'ga yozing va qaysi so'rovlar to'kilishini toping; `pg_stat_database` da `temp_files` va `temp_bytes` ustunlari ham shu hisobni yuritadi (91-darsda).
- Xotira rejasi: `shared_buffers` + lokal chegaralar x ulanishlar. `shared_memory_size` serverda asosiy maydonning o'lchamini beradi, `pg_shmem_allocations` esa uning ichidagi allocation'larni.
- OOM belgilari: `dmesg` dagi `Out of Memory: Killed process`, log'dagi `terminating any other active server processes`. Choralar yuqorida: xotira parametrlarini va `max_connections` ni kamaytirish, pooler, `vm.overcommit_memory=2`.
- Parametrlar contexti muhim: `shared_buffers`, `wal_buffers`, `max_connections` o'zgarishi uchun restart kerak, `work_mem` va `maintenance_work_mem` ni esa sessiya, rol yoki tranzaksiya darajasida o'zgartirish mumkin (7-darsda).

## Xulosa

- Umumiy xotira server ishga tushganda belgilanadi: shared buffers (`shared_buffers`), WAL buffer'lar, lock jadvallari va boshqalar; `pg_shmem_allocations` ularni ro'yxatlaydi, `shared_memory_size` jami hajmni beradi.
- `work_mem` chegara, zaxira emas; har sort va hash operatsiyasiga va har backend'ga alohida, hash'lar uchun `hash_mem_multiplier` ga ko'paytiriladi. Jami sarf ulanishlar, operatsiyalar va chegaraning ko'paytmasiga yaqinlashadi.
- Chegaradan oshganda sort `external merge`, hash esa `Batches` bilan diskka to'kiladi; `EXPLAIN (ANALYZE)` bunday to'kilishni ko'rsatadi. Eng arzon yechim ko'pincha sort'ning o'zini kerak qilmaslik.
- `maintenance_work_mem` va `autovacuum_work_mem` VACUUM va indeks qurishga tegishli; autovacuum worker'lar soniga ko'paytiriladi.
- Xotira tugashi OOM killer orqali server qayta ishga tushishiga olib keladi: chegaralarni hisoblab qo'ying va `work_mem` ni qaerga qo'yishni (sessiya, rol, tranzaksiya) tanlang.
- Keyingi dars: system catalog, `pg_class`, `pg_attribute` va OID: ma'lumotlar bazasining o'zi haqidagi ma'lumot qanday saqlanadi.
