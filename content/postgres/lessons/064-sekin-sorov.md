---
n: 64
slug: sekin-sorov
title: "Sekin so'rovni tahlil qilish amaliyoti: pg_stat_statements va auto_explain"
summary: "Sekin serverda qaysi so'rov aybdor ekanini o'lchash kerak, taxmin qilish emas. pg_stat_statements (shared_preload_libraries va restart talab qiladi) normallashtirilgan so'rovlar (queryid) bo'yicha calls, total_exec_time, mean_exec_time, rows, shared_blks_hit/read, temp_blks_written, wal_*, jit_*, parallel va generic/custom plan hisoblagichlarini yig'adi: total_exec_time bo'yicha tartiblangan ro'yxat eng ko'p vaqt yeydigan so'rovlarni ko'rsatadi. auto_explain log_min_duration dan sekin so'rovlarning haqiqiy rejasini (log_analyze, log_buffers, log_timing, log_nested_statements, sample_rate) log'ga yozadi. Ish tartibi: statistika bo'yicha topish, EXPLAIN (ANALYZE, BUFFERS) bilan qayta ko'rish, rejani 50-63 darslar bilan o'qish, tuzatish, o'lchash. Laboratoriyada bu modullar yo'q, shuning uchun ular hujjat asosida plain sql bloklarida, tahlil esa EXPLAIN va simulyatsiya qilingan statistika jadvali bilan ko'rsatiladi."
duration: 55
sources:
  - id: pg-stat-statements
    note: "pg_stat_statements hujjati: shared_preload_libraries orqali yuklanadi, CREATE EXTENSION bilan view'lar o'rnatiladi; view ustunlari (queryid, calls, total_exec_time, mean_exec_time, rows, shared_blks_*, temp_blks_*, wal_*, jit_*, parallel_workers_*, generic_plan_calls, custom_plan_calls); sozlamalar pg_stat_statements.max (5000), track (top), track_utility (on), track_planning (off), save (on); pg_stat_statements_info.dealloc; so'rovlar normallashtiriladi ($1) va IN ro'yxati $1 /*, ... */ ga qisqartiriladi"
  - id: pg-auto-explain
    note: "auto_explain hujjati: LOAD yoki session_preload_libraries/shared_preload_libraries bilan yuklanadi; default'da hech narsa qilmaydi, log_min_duration (-1) kerak; log_analyze (default off, yoqilsa har tugun vaqti hamma statement'lar uchun o'lchanadi), log_buffers, log_io, log_timing, log_triggers, log_verbose, log_format, log_level (LOG), log_nested_statements (off), sample_rate (1)"
  - id: pg-explain
    note: "Using EXPLAIN bobi: EXPLAIN ANALYZE haqiqiy vaqt, qator soni va loops; BUFFERS: shared hit/read, temp read/written; Rows Removed by Filter; rejani o'qish tartibi"
quiz:
  - q: "Production serverga pg_stat_statements qo'shish uchun nima kerak?"
    options:
      - "CREATE EXTENSION pg_stat_statements yetarli: modul restartsiz darhol statistika yig'adi"
      - "log_min_duration_statement = 0 qilish: statistika server log'idan olinadi"
      - "shared_preload_libraries ga qo'shib restart qilish, keyin CREATE EXTENSION bajarish"
      - "compute_query_id = off qilib reload berish: query ID'ni shundan keyin modul o'zi hisoblaydi"
    answer: 2
    explain: "Modul umumiy xotira ishlatadi, shuning uchun shared_preload_libraries orqali yuklanadi va restart talab qiladi. CREATE EXTENSION faqat view va funksiyalarni o'sha bazada o'rnatadi. compute_query_id default'i auto, modul yuklanganda query ID hisoblanadi."
  - q: "Ikki so'rov: SELECT * FROM orders WHERE customer_id = 5 va WHERE customer_id = 77. pg_stat_statements ularni qanday hisoblaydi?"
    options:
      - "Bitta yozuv: konstantalar $1 ga almashib, ikkalasi bir queryid oladi"
      - "Ikki alohida yozuv: matn bir belgiga farq qilsa ham queryid boshqa bo'ladi"
      - "Bitta yozuv, lekin unda birinchi kelgan so'rovning vaqti saqlanadi"
      - "Yozilmaydi: modul besh martadan ko'p takrorlanganlarni hisoblaydi"
    answer: 0
    explain: "queryid so'rov daraxtidan konstantalarni hisobga olmay hisoblanadi, shuning uchun faqat konstantasi farq qiladigan so'rovlar bir xil queryid oladi (laboratoriyada ko'rdik). Shartlar tuzilishi, jadval yoki ustun farq qilsa queryid ham boshqa."
  - q: "Eng sekin so'rovni topish uchun avval qaysi tartiblash mantiqiy?"
    options:
      - "mean_exec_time bo'yicha: o'rtacha vaqti eng yuqori so'rov doim ko'p yuklama beradi"
      - "total_exec_time bo'yicha: serverdan jami eng ko'p vaqt oladiganlar yuqorida"
      - "calls bo'yicha: eng ko'p chaqirilgan so'rov albatta eng ko'p vaqt sarflaydi"
      - "rows bo'yicha: eng ko'p qator qaytargan so'rov eng qimmat bo'ladi"
    answer: 1
    explain: "Yuklamaga eng ko'p hissa qo'shadigan so'rov odatda total_exec_time bo'yicha yuqorida: millisekund so'rov millionlab chaqirilishi mumkin. Bitta kamdan-kam ishlaydigan, lekin juda sekin so'rovni esa mean_exec_time va max_exec_time bilan topasiz. Ikkala ro'yxatni ham ko'rish kerak."
  - q: "pg_stat_statements da bir so'rovning temp_blks_written ustuni katta. Bu nimani bildiradi va qaysi dars bilan bog'liq?"
    options:
      - "So'rov noto'g'ri indeks tanlagan: ortiqcha o'qilgan indeks bloklari temp sanaladi"
      - "So'rov WAL'ni ko'p yozgan: tranzaksiya log'i bloklari shu ustunda to'planadi"
      - "Ma'lumot shared_buffers'da topilmay, diskdan o'qilgan (buffer kesh bilan bog'liq)"
      - "So'rov work_mem ga sig'may vaqtinchalik fayllarga to'kilgan (59-darsdagi spill)"
    answer: 3
    explain: "temp_blks_read va temp_blks_written vaqtinchalik fayllarga yozilgan bloklar: operatsiya work_mem ga sig'magan. Yechim: so'rovni o'zgartirish, work_mem ni mos so'rov yoki rol uchun oshirish. Kesh miss'i shared_blks_read, WAL esa wal_bytes ustunlarida."
  - q: "auto_explain.log_min_duration = 250ms, auto_explain.log_analyze = on. Production'da bu sozlamaning xavfi nima?"
    options:
      - "Xavfi yo'q: timing ham, log yozuvi ham faqat 250ms dan sekin so'rovlarga ta'sir qiladi"
      - "Log fayli tez kattalashadi, ammo tez so'rovlarning ishlash vaqtiga hech qanday ta'sir bo'lmaydi"
      - "Timing hamma statement'da o'lchanadi, tez so'rovlarda ham: bu serverni sezilarli sekinlashtiradi"
      - "auto_explain har sekin so'rovni qayta bajaradi, shuning uchun yozuvlar ikki marta o'zgaradi"
    answer: 2
    explain: "Hujjat: log_analyze yoqilsa per-plan-node timing hamma statement'lar uchun amalga oshadi, ular log'ga yozilishga yetadimi yoki yo'qmi, va bu ishlashga juda salbiy ta'sir qilishi mumkin. log_timing o'chirilsa narx kamayadi (aniq vaqt o'rniga faqat qator soni), sample_rate esa statement'larning bir qismini tanlaydi."
  - q: "Sekin so'rov topildi (queryid bo'yicha). Keyingi mantiqiy qadam?"
    options:
      - "Haqiqiy parametrlar bilan EXPLAIN (ANALYZE, BUFFERS) qilib, rejani o'rganish"
      - "work_mem ni server bo'yicha 10 baravar oshirib, o'rtacha vaqtni kuzatish"
      - "So'rov tegadigan jadvallardagi barcha indekslarni REINDEX bilan qayta qurish"
      - "Serverni qayta ishga tushirib, kesh tozalangach pg_stat_statements'ni kuzatish"
    answer: 0
    explain: "pg_stat_statements qaysi so'rov aybdorligini aytadi, nega ekanini emas. Sababni reja ko'rsatadi: kutilgan va haqiqiy qator soni farqi (51 va 53-darslar), skan turi, join tartibi, spill. Keyin bitta narsani o'zgartirib qayta o'lchang."
task:
  title: "Eng og'ir so'rovlar ro'yxatini tuzing"
  prompt: |
    Starter `stmts` jadvalini yaratadi: u `pg_stat_statements` ustunlarining (kerakli qismi) soddalashtirilgan SIMULYATSIYASI, qiymatlar qo'lda yozilgan (laboratoriyada `pg_stat_statements` yo'q, shuning uchun o'lchangan ma'lumot emas). Hozir `worst` view'i faqat `queryid` va `total_exec_time` ni qaytaradi.

    `worst` view'ini qayta yarating (`DROP VIEW` va `CREATE VIEW`). U `total_exec_time` bo'yicha eng katta uch so'rovni, shu tartibda, quyidagi ustunlar bilan qaytarsin:

    - `queryid`;
    - `share_pct`: so'rovning `total_exec_time` ulushi hamma `stmts` jami vaqtidan, foizda, 1 xona aniqlikda (jami faqat uchta so'rov emas, jadvalning hamma qatorlaridan hisoblanadi);
    - `mean_ms`: `mean_exec_time`, 1 xonagacha yaxlitlangan;
    - `hit_pct`: `shared_blks_hit / (shared_blks_hit + shared_blks_read)` foizda, 1 xona;
    - `spills`: `temp_blks_written > 0` bo'lsa true.
  lang: sql
  starter: |
    create table stmts (
      queryid bigint primary key,
      query text,
      calls bigint,
      total_exec_time double precision,
      mean_exec_time double precision,
      rows bigint,
      shared_blks_hit bigint,
      shared_blks_read bigint,
      temp_blks_written bigint
    );
    insert into stmts values
      (1, 'select * from orders where customer_id = $1', 900000, 450000.0, 0.5, 900000, 27000000, 900000, 0),
      (2, 'select c.country, sum(o.total) from orders o join customers c on c.id = o.customer_id group by 1', 40, 380000.0, 9500.0, 200, 50000, 1500000, 80000),
      (3, 'update orders set status = $1 where id = $2', 500000, 120000.0, 0.24, 500000, 5000000, 20000, 0),
      (4, 'select count(*) from events where kind = $1', 20000, 90000.0, 4.5, 20000, 9000000, 1000000, 0),
      (5, 'insert into events (user_id, kind) values ($1, $2)', 2000000, 60000.0, 0.03, 2000000, 4000000, 10000, 0),
      (6, 'select 1', 3000000, 3000.0, 0.001, 3000000, 0, 0, 0);

    create view worst as
    select queryid, total_exec_time from stmts order by total_exec_time desc limit 3;

    -- bu yerda view'ni qayta yarating:

    select * from worst;
  solution: |
    create table stmts (
      queryid bigint primary key,
      query text,
      calls bigint,
      total_exec_time double precision,
      mean_exec_time double precision,
      rows bigint,
      shared_blks_hit bigint,
      shared_blks_read bigint,
      temp_blks_written bigint
    );
    insert into stmts values
      (1, 'select * from orders where customer_id = $1', 900000, 450000.0, 0.5, 900000, 27000000, 900000, 0),
      (2, 'select c.country, sum(o.total) from orders o join customers c on c.id = o.customer_id group by 1', 40, 380000.0, 9500.0, 200, 50000, 1500000, 80000),
      (3, 'update orders set status = $1 where id = $2', 500000, 120000.0, 0.24, 500000, 5000000, 20000, 0),
      (4, 'select count(*) from events where kind = $1', 20000, 90000.0, 4.5, 20000, 9000000, 1000000, 0),
      (5, 'insert into events (user_id, kind) values ($1, $2)', 2000000, 60000.0, 0.03, 2000000, 4000000, 10000, 0),
      (6, 'select 1', 3000000, 3000.0, 0.001, 3000000, 0, 0, 0);

    create view worst as
    select queryid, total_exec_time from stmts order by total_exec_time desc limit 3;

    drop view worst;
    create view worst as
    select queryid,
           round((100 * total_exec_time / sum(total_exec_time) over ())::numeric, 1) as share_pct,
           round(mean_exec_time::numeric, 1) as mean_ms,
           round(100.0 * shared_blks_hit / nullif(shared_blks_hit + shared_blks_read, 0), 1) as hit_pct,
           temp_blks_written > 0 as spills
    from stmts
    order by total_exec_time desc
    limit 3;

    select * from worst;
  solutionNotes: |
    - Ulush jami vaqtdan hisoblanadi: `sum(total_exec_time) over ()` oyna funksiyasi `LIMIT` dan oldin, hamma qatorlar bo'yicha hisoblanadi. Agar `LIMIT 3` ni oldin qo'llasangiz (masalan ichki so'rovda), ulushlar yig'indisi 100 foiz bo'lib, noto'g'ri chiqadi.
    - `total_exec_time` bo'yicha tartib "serverga eng ko'p vaqt sarflaydigan" so'rovlarni ko'rsatadi: 1-so'rov millisekundning yarmi, lekin 900 000 marta chaqirilgan. `mean_exec_time` bo'yicha tartib 2-so'rovni birinchi qo'yardi.
    - `hit_pct` ni `nullif` bilan himoyalash nolga bo'lishni oldini oladi (`select 1` da hit ham read ham nol, lekin u top 3 ga kirmaydi; umuman himoya foydali).
    - 2-so'rovning `hit_pct` past (3.2) va `spills` true: kesh va `work_mem` muammosi belgilari, ya'ni uning rejasini `EXPLAIN (ANALYZE, BUFFERS)` bilan ko'rish kerak.
    - Real `pg_stat_statements` da xuddi shu so'rov `FROM pg_stat_statements` bilan ishlaydi, ustun nomlari bir xil. Bu mashq faqat simulyatsiya.
  checklist:
    - "worst ustunlari: queryid, share_pct, mean_ms, hit_pct, spills"
    - "worst 3 qator va total_exec_time bo'yicha tartiblangan"
    - "share_pct hamma stmts jamidan hisoblangan"
    - "hit_pct va spills to'g'ri"
---

## Muammo

Ertalab ilova sekin. Dashboard'da CPU 80 foiz, jamoa bir necha taxmin aytadi: "hisobot so'rovi", "yangi deploy", "indeks yo'qolgan". Har kim o'z gumoniga ishonadi, ammo hech kimda raqam yo'q. Eng yomon yo'l: taxmin bo'yicha `work_mem` ni oshirish yoki indeks qo'shish. Keyingi kun muammo qaytadi.

Kerak bo'lgan narsa o'lchov: qaysi so'rov serverning vaqtini eng ko'p yeydi, qaysi biri keshga sig'maydi va diskka to'kiladi, qaysi so'rovning rejasi o'zgarib qolgan. PostgreSQL buning uchun ikkita standart modul beradi. `pg_stat_statements` hamma so'rovlar bo'yicha yig'ma statistika yuritadi (nima ko'p vaqt oladi), `auto_explain` esa sekin so'rovning haqiqiy rejasini log'ga yozadi (nega sekin). Bu dars ularni 50-63 darslardagi bilimlar bilan bog'laydi: statistika, reja o'qish, join, work_mem, parallel, plan cache.

Laboratoriyada bu ikki modul yo'q: ular server ishga tushishida `shared_preload_libraries` orqali yuklanadi, ikkinchisi esa log fayliga yozadi. Shuning uchun sozlash qismini hujjatdagi sql bloklari bilan ko'rsatamiz, tahlil qismini esa laboratoriyadagi `EXPLAIN`, query ID va simulyatsiya qilingan statistika jadvali bilan.

## Asosiy g'oya

### pg_stat_statements: nima yig'adi

Modul har bajarilgan so'rovni normallashtiradi (konstantalar `$1`, `$2` bilan almashtiriladi) va query ID (`queryid`) bo'yicha jamlaydi. View'da bir qator har bir (baza, foydalanuvchi, queryid, top-level yoki yo'q) kombinatsiyasi uchun. Hujjatdagi misol: `IN (1, 2, 3)` ro'yxati `IN ($1 /*, ... */)` ga qisqartiriladi, shuning uchun turli uzunlikdagi IN ro'yxatlari bitta yozuvga tushadi. Biz buni laboratoriyada ham ko'ramiz (query ID bir xil).

Asosiy ustunlar (hammasi 19 hujjatida):

- `calls`, `total_exec_time`, `mean_exec_time`, `min_exec_time`, `max_exec_time`, `stddev_exec_time`, `rows`: so'rov qancha chaqirilgan, jami va o'rtacha vaqt (millisekund), qaytarilgan yoki ta'sirlangan qatorlar;
- `shared_blks_hit`, `shared_blks_read`, `shared_blks_dirtied`, `shared_blks_written`: bufer keshi bilan ishlash (`hit` keshdan, `read` keshda topilmagan, diskdan yoki OS keshidan);
- `temp_blks_read`, `temp_blks_written`: vaqtinchalik fayllar, ya'ni `work_mem` ga sig'maslik (59-darsda);
- `wal_records`, `wal_fpi`, `wal_bytes`, `wal_buffers_full`: yozish yuklamasi;
- `jit_*`: JIT ga ketgan vaqt (63-darsda);
- `parallel_workers_to_launch` va `parallel_workers_launched`: parallel worker'lar rejalangan va ishga tushgan (60-darsda);
- `generic_plan_calls` va `custom_plan_calls`: shu so'rov generic yoki custom plan bilan necha marta bajarilgan (62-darsda);
- `plans`, `total_plan_time`, `mean_plan_time` va boshqalar: rejalash vaqti, faqat `pg_stat_statements.track_planning` yoqilgan bo'lsa to'ladi (default off, yoqilsa ko'p parallel ulanishda sezilarli yuklama berishi mumkin).

Sozlamalar: `pg_stat_statements.max` (default 5000, restart kerak) saqlanadigan ayrim so'rovlar sonini cheklaydi; ko'p bo'lsa kam chaqirilganlari tashlab yuboriladi va `pg_stat_statements_info.dealloc` oshadi. `.track` (default `top`: faqat klient yuborgan so'rovlar; `all` funksiya ichidagilarni ham), `.track_utility` (default on), `.save` (default on: statistika server to'xtaganda saqlanadi). Query ID hisoblashi uchun `compute_query_id` kerak, default `auto` modul yuklanganda uni yoqadi.

O'rnatish va eng ko'p vaqt oladigan so'rovlarni ko'rish (laboratoriyada bu ishlamaydi, shuning uchun oddiy sql bloki):

```sql
-- postgresql.conf (o'zgargach server qayta ishga tushadi)
shared_preload_libraries = 'pg_stat_statements'
pg_stat_statements.track = top

-- har bir kerakli bazada bir marta:
CREATE EXTENSION pg_stat_statements;

-- eng ko'p vaqt oladigan so'rovlar:
SELECT queryid,
       calls,
       round(total_exec_time::numeric, 1) AS total_ms,
       round(mean_exec_time::numeric, 2) AS mean_ms,
       rows,
       round(100 * total_exec_time / sum(total_exec_time) OVER (), 1) AS pct,
       left(query, 80) AS query
FROM pg_stat_statements
ORDER BY total_exec_time DESC
LIMIT 10;
```

Xavfsizlik: boshqa foydalanuvchilarning so'rov matni va `queryid` ni faqat superuser va `pg_read_all_stats` huquqi bor rol ko'radi. Statistikani nolga qaytarish uchun `pg_stat_statements_reset` funksiyasi bor.

### auto_explain: sekin so'rovning haqiqiy rejasi

`pg_stat_statements` qaysi so'rov og'irligini aytadi, lekin uning rejasini ko'rsatmaydi, parametr qiymatlarini ham. `auto_explain` modul shuni to'ldiradi: so'rov `auto_explain.log_min_duration` dan uzoq ishlasa, uning rejasi serverning log fayliga yoziladi (`EXPLAIN` natijasi kabi). Default'da modul hech narsa qilmaydi: `log_min_duration` `-1` (o'chiq), uni qo'ymasangiz natija bo'lmaydi. Uni yuklash uchun `session_preload_libraries` (yangi sessiyalar uchun, restartsiz) yoki `shared_preload_libraries` ishlatiladi; superuser bitta sessiyada `LOAD 'auto_explain'` ham qila oladi.

Muhim parametrlar: `log_analyze` (default off) rejaga haqiqiy vaqt va qator sonlarini qo'shadi, ya'ni `EXPLAIN ANALYZE` kabi. `log_buffers`, `log_io` va `log_wal`: bufer, I/O va WAL statistikasi (ular `log_analyze` ni talab qiladi). `log_timing` (default on): har tugun vaqti. `log_nested_statements` (default off): funksiya ichidagi so'rovlar. `sample_rate` (default 1): so'rovlarning faqat bir qismini tushuntirish. `log_format` (default text; xml, json, yaml ham bor), `log_level` (default LOG), `log_parameter_max_length` (parametr qiymatlari log'ga qanchalik yoziladi). Hamma auto_explain sozlamalarini faqat superuser o'zgartira oladi.

Xavf: `log_analyze` yoqilsa, hujjatga ko'ra, per-plan-node timing hamma statement'lar uchun o'lchanadi, ular log'ga yozilishga yetadimi yo'qmi, bu ishlashga juda salbiy ta'sir qilishi mumkin. Yengillashtirish: `log_timing = off` (faqat qator sonlari) va/yoki `sample_rate` ni 1 dan kam qilish.

Namuna sozlash (`session_preload_libraries`, yangi sessiyalar uchun restartsiz, o'zgarish reload bilan):

```sql
-- postgresql.conf yoki ALTER SYSTEM, keyin reload
session_preload_libraries = 'auto_explain'
auto_explain.log_min_duration = '500ms'
auto_explain.log_analyze = on
auto_explain.log_buffers = on
auto_explain.log_timing = off
auto_explain.sample_rate = 0.2
```

## Chuqurroq: ish tartibi

Sekin so'rovni tahlil qilish takrorlanadigan jarayon. Besh qadam:

1. Topish. `pg_stat_statements` ni `total_exec_time` bo'yicha tartiblang: serverga eng ko'p vaqt sarflaydigan so'rovlar yuqorida. So'ng `mean_exec_time` va `max_exec_time` bo'yicha tartiblang: kamdan-kam ishlaydigan, lekin juda sekin so'rovlar. Ikki ro'yxat turli xil muammolarni ochadi: birinchisi ko'p chaqiriladigan arzon so'rovlar (900 000 marta yarim millisekund), ikkinchisi og'ir hisobotlar.
2. Tasniflash. Ustunlarga qarab so'rovning tabiati ko'rinadi. `shared_blks_read` yuqori va `hit` past: keshga sig'maydi yoki ko'p ma'lumot o'qiydi. `temp_blks_written` > 0: spill (59-dars). `rows / calls` katta: har chaqiriqda ko'p qator qaytaradi. `wal_bytes` katta: yozuvchi so'rov. `parallel_workers_launched` < `parallel_workers_to_launch`: worker yetmayapti (60-dars). `generic_plan_calls` ko'p: generic plan bahosi muammosi bo'lishi mumkin (62-dars).
3. Qayta ko'rish. So'rovni haqiqiy parametr qiymatlari bilan `EXPLAIN (ANALYZE, BUFFERS)` orqali ishga tushiring (yozuvchi so'rovni tranzaksiyada qilib `ROLLBACK` bilan). Parametr qiymatini bilmasangiz, `auto_explain` log'idan oling: u haqiqiy reja va parametrlarni beradi. `auto_explain` aynan shu qadam uchun: ilova ichidagi, sizning psql'ingizda takrorlab bo'lmaydigan holatni ham ushlaydi.
4. O'qish. Rejani 50-63 darslardagi qoidalar bilan o'qing: kutilgan va haqiqiy qator soni farqi katta bo'lgan birinchi tugun (statistika muammosi, 51 va 53-darslar), `Rows Removed by Filter` katta (indeks kerak yoki shart indeksga mos emas), `loops` katta (nested loop yaxshi emas), `Disk Usage` yoki `temp` (work_mem), `Workers Launched` kam, `$1` belgisi (generic plan).
5. Tuzatish va qayta o'lchash. Bitta narsani o'zgartiring (indeks, so'rov, sozlama). Tuzatishdan keyin shu so'rovning `mean_exec_time` ini oldingi bilan solishtiring: kerak bo'lsa `pg_stat_statements_reset` ni faqat shu `queryid` uchun chaqirib yangi o'lchovni toza boshlang.

`queryid` ni ilovaning so'rovi bilan bog'lash uchun `EXPLAIN (VERBOSE)` (`compute_query_id` yoqilganda) yoki `pg_stat_activity.query_id` ustuni ham ishlatiladi.

## Misol: query ID va bir so'rovni tahlil qilish

Birinchi blok `queryid` ning ishlashini ko'rsatadi. `compute_query_id = on` bilan `EXPLAIN (VERBOSE)` da `Query Identifier` chiqadi; `qid` funksiyasi uni JSON'dan olib solishtiradi (uzun sonlarni chop etmaslik uchun). Konstantasi farqli so'rovlar bir xil query ID oladi, tuzilishi farqli esa boshqa. So'rov matnidagi qo'shtirnoqni dollar belgili tirnoq (`$q$`) bilan yozamiz.

```pg run
create table orders (id int primary key, customer_id int not null, status text, created_at timestamptz not null, total numeric(10,2));
insert into orders select g, g % 3000, case when g % 40 = 0 then 'open' else 'done' end,
       timestamptz '2026-01-01' + (g || ' minutes')::interval, g % 500
from generate_series(1, 30000) g;
analyze orders;

set compute_query_id = on;
create function qid(q text) returns text language plpgsql as $$
declare r jsonb;
begin
  execute 'explain (verbose, format json, costs off) ' || q into r;
  return r->0->>'Query Identifier';
end $$;

select qid('select * from orders where customer_id = 5') = qid('select * from orders where customer_id = 77') as konstanta_farqi,
       qid('select * from orders where customer_id = 5') = qid($q$select * from orders where status = 'open'$q$) as tuzilish_farqi,
       qid('select * from orders where customer_id in (1,2,3)') = qid('select * from orders where customer_id in (1,2,3,4,5)') as in_royxati,
       qid('select * from orders where customer_id = 5') is not null as query_id_bor;
```

```text
 konstanta_farqi | tuzilish_farqi | in_royxati | query_id_bor
-----------------+----------------+------------+--------------
 t               | f              | t          | t
(1 row)
```

Birinchi ustun `true`: `customer_id = 5` va `customer_id = 77` bir xil query ID oladi, shuning uchun `pg_stat_statements` ularni bitta yozuvga jamlaydi. Ikkinchisi `false`: shart boshqa ustunga qo'yilgan, tuzilish farqli. Uchinchisi `true`: IN ro'yxati uzunligi farqi query ID ni o'zgartirmaydi. Bu normallashtirishning foydasi: ilovaning minglab konstantali so'rovlari bitta qatorga yig'iladi.

Ikkinchi blok topilgan sekin so'rovni qayta ko'rishni ko'rsatadi. Faraz qilaylik, `pg_stat_statements` da `created_at` oralig'i va `status` bo'yicha sanash so'rovi birinchi o'rinda. `EXPLAIN (ANALYZE)` da `Rows Removed by Filter` katta: 36 qator uchun 30 000 qator o'qilgan. Indeks yaratgach reja o'zgaradi. Oxirida spill ko'rinishi: `work_mem = 64kB` bilan `temp` bufer hisoblagichlari paydo bo'ladi, ya'ni `pg_stat_statements` dagi `temp_blks_written` shu manbadan.

```pg run
create table orders (id int primary key, customer_id int not null, status text, created_at timestamptz not null, total numeric(10,2));
insert into orders select g, g % 3000, case when g % 40 = 0 then 'open' else 'done' end,
       timestamptz '2026-01-01' + (g || ' minutes')::interval, g % 500
from generate_series(1, 30000) g;
analyze orders;

explain (analyze, buffers off, costs off, timing off, summary off)
select count(*) from orders
where created_at >= '2026-01-10' and created_at < '2026-01-11' and status = 'open';

create index on orders (created_at);
explain (analyze, buffers off, costs off, timing off, summary off)
select count(*) from orders
where created_at >= '2026-01-10' and created_at < '2026-01-11' and status = 'open';

set work_mem = '64kB';
explain (analyze, buffers, costs off, timing off, summary off)
select customer_id, count(*) from orders group by customer_id order by 2 desc limit 3;
```

```text
Aggregate (actual rows=1.00 loops=1)
  ->  Seq Scan on orders (actual rows=36.00 loops=1)
        Filter: ((created_at >= '2026-01-10 00:00:00+00'::timestamp with time zone) AND (created_at < '2026-01-11 00:00:00+00'::timestamp with time zone) AND (status = 'open'::text))
        Rows Removed by Filter: 29964

Aggregate (actual rows=1.00 loops=1)
  ->  Index Scan using orders_created_at_idx on orders (actual rows=36.00 loops=1)
        Index Cond: ((created_at >= '2026-01-10 00:00:00+00'::timestamp with time zone) AND (created_at < '2026-01-11 00:00:00+00'::timestamp with time zone))
        Filter: (status = 'open'::text)
        Rows Removed by Filter: 1404
        Index Searches: 1

Limit (actual rows=3.00 loops=1)
  Buffers: shared hit=224, temp read=60 written=129
  ->  Sort (actual rows=3.00 loops=1)
        Sort Key: (count(*)) DESC
        Sort Method: top-N heapsort  Memory: 25kB
        Buffers: shared hit=224, temp read=60 written=129
        ->  HashAggregate (actual rows=3000.00 loops=1)
              Group Key: customer_id
              Batches: 5  Memory Usage: 129kB  Disk Usage: 688kB
              Buffers: shared hit=221, temp read=60 written=129
              ->  Seq Scan on orders (actual rows=30000.00 loops=1)
                    Buffers: shared hit=221
Planning:
  Buffers: shared hit=30
```

Birinchi reja: `Seq Scan` va `Rows Removed by Filter: 29964`, ya'ni 36 mos qator uchun butun jadval o'qildi. `created_at` bo'yicha indeksdan keyin: `Index Scan` va `Index Cond` faqat vaqt oralig'iga, `Rows Removed by Filter: 1404` esa `status` filtridan: o'qilgan qatorlar soni 30 000 dan 1440 gacha kamaydi. Qolgan `status` filtri uchun kompozit indeks ham mumkin, lekin o'lchov birinchi katta farqni allaqachon ko'rsatdi. Uchinchi reja: `HashAggregate` `Batches: 5`, `Disk Usage: 688kB` va `Buffers: ... temp read=60 written=129`. Aynan shu qiymatlar `pg_stat_statements` da `temp_blks_read` va `temp_blks_written` bo'lib yig'iladi.

### Mashq: eng og'ir so'rovlar ro'yxatini tuzing

`pg_stat_statements` laboratoriyada yo'q, shuning uchun starter uning soddalashtirilgan SIMULYATSIYASINI beradi: `stmts` jadvali, qiymatlari qo'lda yozilgan (o'lchangan emas). Siz "eng og'ir uchta so'rov" ro'yxatini yaratasiz: real serverda xuddi shu so'rovni `FROM pg_stat_statements` bilan ishlatasiz.

```pg run
create table stmts (
  queryid bigint primary key,
  query text,
  calls bigint,
  total_exec_time double precision,
  mean_exec_time double precision,
  rows bigint,
  shared_blks_hit bigint,
  shared_blks_read bigint,
  temp_blks_written bigint
);
insert into stmts values
  (1, 'select * from orders where customer_id = $1', 900000, 450000.0, 0.5, 900000, 27000000, 900000, 0),
  (2, 'select c.country, sum(o.total) from orders o join customers c on c.id = o.customer_id group by 1', 40, 380000.0, 9500.0, 200, 50000, 1500000, 80000),
  (3, 'update orders set status = $1 where id = $2', 500000, 120000.0, 0.24, 500000, 5000000, 20000, 0),
  (4, 'select count(*) from events where kind = $1', 20000, 90000.0, 4.5, 20000, 9000000, 1000000, 0),
  (5, 'insert into events (user_id, kind) values ($1, $2)', 2000000, 60000.0, 0.03, 2000000, 4000000, 10000, 0),
  (6, 'select 1', 3000000, 3000.0, 0.001, 3000000, 0, 0, 0);

create view worst as
select queryid, total_exec_time from stmts order by total_exec_time desc limit 3;

-- bu yerda view'ni qayta yarating:

select * from worst;
```

```pg test
select 'worst ustunlari: queryid, share_pct, mean_ms, hit_pct, spills' as test,
       (select string_agg(column_name, ',' order by ordinal_position)
          from information_schema.columns where table_name = 'worst')
         = 'queryid,share_pct,mean_ms,hit_pct,spills' as ok;
select 'worst 3 qator va total_exec_time bo''yicha tartibda' as test,
       coalesce((select array_agg(queryid order by (to_jsonb(w)->>'share_pct')::numeric desc) from worst w)
                = array[1, 2, 3]::bigint[], false) as ok;
select 'share_pct hamma stmts jamidan hisoblangan' as test,
       coalesce((select (to_jsonb(w)->>'share_pct')::numeric from worst w where queryid = 1)
                = round(100 * 450000.0 / (select sum(total_exec_time) from stmts)::numeric, 1), false) as ok;
select 'mean_ms 1 xona yaxlitlangan' as test,
       coalesce((select (to_jsonb(w)->>'mean_ms')::numeric from worst w where queryid = 2) = 9500.0, false) as ok;
select 'hit_pct to''g''ri hisoblangan' as test,
       coalesce((select (to_jsonb(w)->>'hit_pct')::numeric from worst w where queryid = 2)
                = round(100.0 * 50000 / (50000 + 1500000), 1), false) as ok;
select 'spills faqat 2-so''rov uchun true' as test,
       coalesce((select array_agg(queryid order by queryid) from worst w
                 where (to_jsonb(w)->>'spills')::boolean) = array[2]::bigint[], false) as ok;
```

## Qachon qo'llamaslik kerak

- `pg_stat_statements.track_planning` ni hamma joyda yoqmang: rejalash vaqti ham o'lchanadi va bir xil tuzilishli so'rovlarni ko'p parallel ulanish yuborsa, bir nechta yozuvni yangilashda raqobat paydo bo'lib, sezilarli sekinlashadi (hujjat ogohlantiradi). Faqat rejalash muammosi shubha qilinganda yoqing.
- `auto_explain.log_analyze = on` ni butun production uchun `log_min_duration` bilan xavfsiz deb o'ylamang: har statement'da tugun vaqtlari o'lchanadi. `log_timing = off` va `sample_rate` bilan yoki faqat muammoli rol yoki bazada ishlating.
- `auto_explain.log_min_duration = 0` ni ochiq qoldirmang: hamma so'rov log'ga yoziladi va diskni to'ldiradi.
- Statistikani ko'r-ko'rona `pg_stat_statements_reset` bilan nolga qaytarmang: boshqa kishining tahlilini buzasiz va taqqoslash uchun asos yo'qoladi. Reset'dan oldin natijani saqlab oling yoki faqat kerakli `queryid` ni qaytaring.
- `queryid` ni doimiy identifikator deb hisoblamang: hujjat uning barqarorligi kafolatlanmasligini, versiyalar o'rtasida o'zgarishi mumkinligini ogohlantiradi. Uzoq muddatli saqlashda `queryid` ni `query` matni va versiya bilan birga saqlang.
- Laboratoriyada ikkala modul yo'q: bu darsdagi `pg_stat_statements` va `auto_explain` ma'lumotlari hujjatga tayanadi, mashqdagi jadval esa simulyatsiya.

## Production'da

- `pg_stat_statements` ni har production bazada yoqing: ortiqcha yuklama kichik, foyda katta. `pg_stat_statements.max` ni 5000 dan oshirishni faqat `pg_stat_statements_info.dealloc` tez oshayotgan bo'lsa ko'rib chiqing.
- Haftalik rejim: `total_exec_time` bo'yicha 10 ta so'rovni yozib boring, farqlarni solishtiring. `calls` o'sgan yoki `mean_exec_time` yomonlashgan so'rovlar reja o'zgarganidan darak beradi (62-dars: generic plan, 53-dars: statistika).
- Rolga bog'liq muammo bo'lsa `auto_explain` ni faqat o'sha rol uchun yoqing: `ALTER ROLE report_user SET auto_explain.log_min_duration = '1s'` (modul `session_preload_libraries` bilan yuklangan bo'lishi kerak).
- `log_min_duration_statement` (server sozlamasi) sekin so'rovning matnini log'ga yozadi, `log_temp_files` (59-dars) spill bo'lgan so'rovlarni; `auto_explain` esa ularga rejani qo'shadi. Uchtasini birga ishlatish qulay: avval so'rov topiladi, keyin reja ko'riladi.
- Keshlangan reja bilan bog'liq muammoda `pg_stat_statements` dagi `generic_plan_calls` va `custom_plan_calls` ni solishtiring (62-dars), parallel bilan bog'liqda `parallel_workers_to_launch` va `parallel_workers_launched` ni (60-dars), JIT bilan bog'liqda `jit_*` ustunlarini (63-dars).
- Bu modullar o'rniga tashqi APM yoki monitoring ishlatilsa ham, asosiy g'oya o'zgarmaydi: avval yig'ma statistika, keyin bitta so'rovning haqiqiy rejasi.

## Xulosa

- `pg_stat_statements` so'rovlarni normallashtirib (`queryid`) jamlaydi: `calls`, `total_exec_time`, `mean_exec_time`, bufer, `temp_blks_*`, WAL, JIT, parallel va plan hisoblagichlari. U `shared_preload_libraries` va restart talab qiladi, view'lar `CREATE EXTENSION` bilan o'rnatiladi.
- Tahlil `total_exec_time` bo'yicha boshlanadi (serverga eng ko'p vaqt), keyin `mean_exec_time` va `max_exec_time` bilan alohida sekin so'rovlar topiladi.
- `auto_explain` default'da hech narsa qilmaydi: `log_min_duration` ni qo'ying. `log_analyze` hamma statement'larga tugun vaqti o'lchash narxini qo'shadi: `log_timing = off` va `sample_rate` yordam beradi.
- Ish tartibi: topish, tasniflash (`temp_blks`, `shared_blks_read`, `rows/calls`), `EXPLAIN (ANALYZE, BUFFERS)` bilan qayta ko'rish, rejani 50-63 darslar bilan o'qish, bitta o'zgartirish, qayta o'lchash.
- Konstantalari farqli so'rovlar bir `queryid` oladi, IN ro'yxati uzunligi ham ahamiyatsiz; `queryid` versiyalar o'rtasida barqaror deb kafolatlanmagan.
- Keyingi modul: qulflar va bir vaqtdagi ishlash, birinchi dars jadval qulflari.
