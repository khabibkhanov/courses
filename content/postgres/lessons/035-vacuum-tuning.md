---
n: 35
slug: vacuum-tuning
title: "VACUUM tuning amaliyoti: katta va tez o'zgaradigan jadvallar"
summary: "VACUUM'ni sozlashning amaliy tartibi: avval sababni topish (uzoq tranzaksiya, replika, replication slot, prepared tranzaksiya), keyin cost-based delay arifmetikasi (cost limit, delay, sahifa narxlari va ular beradigan MB/s), worker'lar soni va cost limit taqsimoti, maintenance_work_mem va autovacuum_work_mem, vacuum_buffer_usage_limit, parallel VACUUM va PostgreSQL 19 dagi parallel autovacuum, jadval darajasidagi sozlamalar (shu jumladan TOAST), queue va insert-only jadvallar. Laboratoriyada cost limit natijalarini hisoblash va reloptions."
duration: 55
sources:
  - id: pg-autovacuum-config
    note: "config.sgml 'Automatic Vacuuming' va 'Cost-based Vacuum Delay': autovacuum_vacuum_cost_limit (-1 bo'lsa vacuum_cost_limit ishlatiladi va worker'lar orasida taqsimlanadi), autovacuum_vacuum_cost_delay (2ms), vacuum_cost_page_hit/miss/dirty (1, 2, 20), autovacuum_work_mem, autovacuum_max_workers, autovacuum_worker_slots, autovacuum_max_parallel_workers"
  - id: pg-vacuum
    note: "Maintenance bo'limi 'Routine Vacuuming' va VACUUM ref sahifasi: PARALLEL, INDEX_CLEANUP, TRUNCATE, BUFFER_USAGE_LIMIT, DISABLE_PAGE_SKIPPING opsiyalari; uzoq tranzaksiya va replikatsiya slot'lari tozalashni to'sishi; jadval darajasidagi storage parametrlar"
  - id: pg-monitoring
    note: "monitoring.sgml: pg_stat_progress_vacuum (19 da mode, started_by, delay_time, max_dead_tuple_bytes, dead_tuple_bytes, num_dead_item_ids ustunlari), pg_stat_activity (backend_xmin, xact_start), pg_stat_replication_slots; progress view orqali vacuum'ni kuzatish"
quiz:
  - q: "Jadvalda dead tuple'lar to'planib bormoqda, autovacuum ishlayapti va jadvalni muntazam VACUUM qilayapti, lekin n_dead_tup kamaymayapti. Eng ehtimolli sabab?"
    options:
      - "autovacuum_naptime juda katta, shuning uchun har o'tish dead tuple'lardan orqada qoladi"
      - "Eski snapshot, slot yoki prepared tranzaksiya tozalash gorizontini orqada ushlab turibdi"
      - "Oddiy VACUUM dead tuple'ni faqat belgilaydi, ular ANALYZE bajarilgandagina o'chadi"
      - "autovacuum_max_workers kichik, shuning uchun bitta worker topilgan tuple'ni o'chira olmaydi"
    answer: 1
    explain: "VACUUM faqat hamma snapshot'lar uchun ko'rinmas bo'lgan versiyalarni o'chiradi. Eng eski xmin gorizontini ushlab turuvchi manbalar: uzoq transaction, replikaning hot_standby_feedback'i, replication slot'ning xmin'i va prepared transaction. Worker sonini oshirish bu holatni o'zgartirmaydi: tozalash ishi bajariladi, lekin hech narsa o'chirilmaydi."
  - q: "Default'lar bilan (vacuum_cost_limit 200, autovacuum_vacuum_cost_delay 2ms, page_dirty 20) bitta autovacuum worker nazariy jihatdan sekundiga ko'pi bilan nechta sahifani 'dirty' qila oladi?"
    options:
      - "200 ta"
      - "500 ta"
      - "50 000 ta"
      - "5000 ta"
    answer: 3
    explain: "Delay 2 ms, ya'ni sekundiga 500 ta tsikl. Har tsiklda 200 cost sarflanadi: 500 * 200 = 100 000 cost/s. Dirty sahifa 20 cost turadi, demak 5000 sahifa/s, 8 KB sahifada bu 39 MB/s ga yaqin. Miss (2) uchun 50 000 sahifa/s, hit (1) uchun 100 000. Katta jadvalda bu tez emas."
  - q: "autovacuum_vacuum_cost_limit = -1 va vacuum_cost_limit = 200. 3 ta worker bir vaqtda ishlayapti. Har worker qancha cost limit oladi?"
    options:
      - "Limit bo'linadi: har bir worker'ga 67 ga yaqin tegadi"
      - "Har worker to'liq 200 oladi, yig'indi esa 600 ga yetib boradi"
      - "Har worker 600 oladi, chunki limit worker soniga ko'paytiriladi"
      - "-1 bo'lgani uchun worker'larda cost limit umuman qo'llanmaydi"
    answer: 0
    explain: "Hujjat: qiymat ishlayotgan worker'lar orasida taqsimlanadi, shunda hammaning limiti yig'indisi oshmaydi. Shuning uchun worker sonini oshirish umumiy tezlikni oshirmaydi, faqat parallel ishlashni beradi. Jadval darajasida o'zining cost parametrlari berilgan jadval taqsimotga qatnashmaydi."
  - q: "Katta (100 GB) jadvalda bitta VACUUM juda sekin tugayapti, indekslari ko'p. Qaysi sozlash va opsiya aniq yordam beradi?"
    options:
      - "autovacuum_naptime'ni 1 soniyaga tushirib, vacuum'ni tez-tez uyg'otish"
      - "`vacuum_cost_page_hit`'ni 0 qilib, indeks o'qishlarini to'xtatish"
      - "`VACUUM (PARALLEL n)` va `maintenance_work_mem`'ni oshirish"
      - "Fillfactor'ni 100 qilib, joriy VACUUM o'qiydigan hajmni kamaytirish"
    answer: 2
    explain: "Indekslarni tozalash VACUUM'ning katta qismi. PARALLEL opsiyasi indekslarni alohida worker'larda qayta ishlaydi (kamida ikkita indeks kerak). Katta TID store dead tuple'larni bir o'tishda sig'dirib, indekslarni bir necha marta o'qishdan saqlaydi. 19 da autovacuum_max_parallel_workers bilan parallel autovacuum mumkin, default 0."
  - q: "Faqat INSERT qilinadigan katta log jadvalida avvalgi PostgreSQL'larda autovacuum kam ishga tushardi va bir kuni ulkan aggressive vacuum kelardi. Hozir bunga qarshi qaysi mexanizm bor?"
    options:
      - "Insert threshold bo'yicha vacuum: unfrozen sahifalar to'planganda tuple'lar oldindan freeze qilinadi"
      - "Bunday mexanizm yo'q: INSERT-only jadvalda dead tuple bo'lmagani uchun vacuum shart emas"
      - "Server katta log jadvalini avtomatik partition qiladi va har qismini alohida freeze qiladi"
      - "Autoanalyze jadval statistikasini yig'ayotganda sahifalardagi tuple'larni freeze qiladi"
    answer: 0
    explain: "autovacuum_vacuum_insert_threshold va insert_scale_factor (31-dars) insert-only jadvalni vaqtida VACUUM'ga olib keladi. VACUUM esa sahifalarni all-visible va (imkon bo'lsa) all-frozen qiladi, bu index-only scan va keyingi aggressive vacuum ishini kamaytiradi (32-dars)."
  - q: "Kichik, lekin sekundiga yuzlab marta yangilanadigan queue jadvali (hajmi bir necha MB). Qaysi yondashuv to'g'ri?"
    options:
      - "Global `autovacuum_naptime`'ni 1 soniya qilib, hamma jadvalga bir xil agressiv sozlama berish"
      - "Shu jadvalga past scale_factor, threshold va cost_delay berish, uzoq tranzaksiyalarni yo'qotish"
      - "Shu jadvalda autovacuum'ni o'chirib, bloat'ni haftada bir marta VACUUM FULL bilan yig'ishtirish"
      - "Shu jadval fillfactor'ini 10 qilish: HOT dead tuple'larni hal qiladi, vacuum sozlash shart emas"
    answer: 1
    explain: "Queue jadvalda qiyinchilik hajmda emas, tozalash chastotasida: dead tuple tez to'planadi. Jadval darajasidagi sozlamalar (scale_factor 0 yoki juda kichik, threshold bir necha ming, cost_delay 0) vacuum'ni tez-tez va tez bajaradi. Eng muhimi uzoq tranzaksiyalar yo'qligi: ular gorizontni ushlab, hamma sozlamani befoyda qiladi."
task:
  title: "Tez o'zgaradigan queue jadvali uchun autovacuum sozlamalari"
  prompt: |
    `hot_queue` jadvali kichik (5000 qator), lekin soniyasiga yuzlab marta yangilanadi. Global default'lar bilan uning vacuum chegarasi 50 + 0.2 * 5000 = 1050 qator va autovacuum cost delay 2 ms: dead tuple tez to'planadi, vacuum esa sekin tozalaydi. Starter `opt` funksiyasi va `queue_settings` view'ini yaratadi: u jadvalning samarali sozlamalarini ko'rsatadi.

    Vazifa: faqat `hot_queue` jadvaliga bitta `ALTER TABLE ... SET (...)` bilan quyidagilarni bering: vacuum chegarasi (threshold + scale_factor * reltuples) 1000 dan oshmasin, autovacuum cost delay 0 bo'lsin, fillfactor 50 dan 90 gacha bo'lsin. Global sozlamalarni va boshqa jadvallarni o'zgartirmang, `autovacuum_enabled` ni o'chirmang.
  lang: sql
  starter: |
    create table hot_queue (id int primary key, state text, payload text);
    insert into hot_queue select g, 'ready', 'x' from generate_series(1, 5000) g;
    analyze hot_queue;
    create table archive (id int primary key, note text);

    create function opt(r regclass, name text, fallback text) returns text
    language sql stable as $$
      select coalesce(
        (select split_part(o, '=', 2) from pg_class c, unnest(c.reloptions) o
         where c.oid = r and o like name || '=%'),
        fallback)
    $$;

    create view queue_settings as
    select c.relname,
           c.reltuples::bigint as reltuples,
           opt(c.oid, 'autovacuum_vacuum_threshold', current_setting('autovacuum_vacuum_threshold'))::float8
             + opt(c.oid, 'autovacuum_vacuum_scale_factor', current_setting('autovacuum_vacuum_scale_factor'))::float8 * c.reltuples as vacuum_threshold,
           opt(c.oid, 'autovacuum_vacuum_cost_delay', current_setting('autovacuum_vacuum_cost_delay'))  as cost_delay,
           opt(c.oid, 'fillfactor', '100')::int as fillfactor
    from pg_class c
    where c.relname in ('hot_queue', 'archive');

    -- Bu yerga ALTER TABLE yozing

    select * from queue_settings order by relname;
  solution: |
    create table hot_queue (id int primary key, state text, payload text);
    insert into hot_queue select g, 'ready', 'x' from generate_series(1, 5000) g;
    analyze hot_queue;
    create table archive (id int primary key, note text);

    create function opt(r regclass, name text, fallback text) returns text
    language sql stable as $$
      select coalesce(
        (select split_part(o, '=', 2) from pg_class c, unnest(c.reloptions) o
         where c.oid = r and o like name || '=%'),
        fallback)
    $$;

    create view queue_settings as
    select c.relname,
           c.reltuples::bigint as reltuples,
           opt(c.oid, 'autovacuum_vacuum_threshold', current_setting('autovacuum_vacuum_threshold'))::float8
             + opt(c.oid, 'autovacuum_vacuum_scale_factor', current_setting('autovacuum_vacuum_scale_factor'))::float8 * c.reltuples as vacuum_threshold,
           opt(c.oid, 'autovacuum_vacuum_cost_delay', current_setting('autovacuum_vacuum_cost_delay'))  as cost_delay,
           opt(c.oid, 'fillfactor', '100')::int as fillfactor
    from pg_class c
    where c.relname in ('hot_queue', 'archive');

    alter table hot_queue set (
      autovacuum_vacuum_scale_factor = 0,
      autovacuum_vacuum_threshold = 500,
      autovacuum_vacuum_cost_delay = 0,
      fillfactor = 80
    );

    select * from queue_settings order by relname;
  solutionNotes: |
    - Kichik, tez o'zgaradigan jadvalda scale_factor ni 0 ga tushirish chegarani faqat threshold'ga bog'laydi (500). Shunda jadval o'sib ketsa ham chegara barqaror qoladi va dead tuple soni cheklanadi.
    - `autovacuum_vacuum_cost_delay = 0` bu jadval uchun vacuum'ni to'xtovsiz bajaradi. Bunday jadval worker'lar orasidagi cost taqsimotiga qatnashmaydi, shuning uchun uni faqat kichik, muhim jadvalga bering: katta jadvalda I/O'ni to'ldirib yuboradi.
    - `fillfactor = 80` sahifada HOT update uchun joy qoldiradi (34-dars): queue'dagi har bir state o'zgarishi indeks yozuvisiz o'tadi. Mavjud sahifalar o'zgarmaydi, faqat yangi yozilganlari.
    - Sozlamalar faqat `hot_queue` jadvalida saqlanadi; `archive` global default'larda qoladi. Hamma jadvalga agressiv sozlama berish keraksiz yuk.
    - Sozlama muammoning bir qismi xolos: uzoq tranzaksiya gorizontni ushlab tursa, hech qaysi sozlama dead tuple'larni o'chirmaydi.
  checklist:
    - "Vacuum chegarasi formulasini (threshold + scale_factor * reltuples) qo'llay oldim"
    - "cost_delay ni faqat shu jadvalga berdim, global sozlamaga tegmadim"
    - "fillfactor ni HOT va queue ishi nuqtai nazaridan asosladim"
    - "Sozlamadan oldin uzoq tranzaksiyalarni tekshirish kerakligini bilaman"
---

## Muammo

Jadvalingiz o'sib bormoqda, autovacuum jurnalida "dead tuple" soni katta, lekin hajm qaytmayapti. Birinchi istak: parametrni burab ko'rish. `autovacuum_vacuum_cost_limit` ni 2000 ga, `autovacuum_max_workers` ni 10 ga ko'taraman, hammasi yaxshi bo'ladi. Ko'p hollarda bu yordam bermaydi, chunki muammo tozalash tezligida emas: tozalash hech narsa o'chira olmayapti. Yoki aksincha, tezlik haqiqatan yetishmaydi, lekin worker'lar soni uni oshirmaydi.

Bu dars o'zgartirish tartibi haqida. Avval bloat sababini topamiz: tozalash gorizontini nima ushlab turibdi. Keyin tezlikni hisoblaymiz: cost-based delay qancha MB/s beradi. Shundan keyingina sozlamalarni o'zgartiramiz: global va jadval darajasida. 29-35 darslarning hammasi shu yerga qaytadi: dead tuple, VACUUM bosqichlari, autovacuum chegaralari, freeze va pruning. Hozir ularni bitta amaliy tartibga birlashtiramiz.

Sozlash qoidasi: global sozlamalar ko'pchilik jadvalga mos bo'lsin, istisnolarga (juda katta va juda tez o'zgaradigan jadvallar) jadval darajasidagi sozlamalar berilsin. Hamma narsani global darajada agressiv qilib qo'yish bitta yomon jadval uchun butun serverga yuk qo'yadi.

## Asosiy g'oya

Tuning to'rt qadamdan iborat va ular shu tartibda bajariladi:

1. **Gorizontni tekshiring.** `pg_stat_activity` da eng eski `xact_start` va `backend_xmin`, `pg_replication_slots` da `xmin` va `catalog_xmin`, `pg_prepared_xacts`, replikaning `hot_standby_feedback`'i. Agar eski xmin bor bo'lsa, VACUUM hech narsa o'chira olmaydi va tezlik sozlash befoyda. Avval shuni yo'qoting.
2. **Tezlikni hisoblang.** VACUUM yuklanishni cost-based delay bilan cheklaydi: ma'lum cost to'planganda `delay` ga uxlaydi. Natijaviy MB/s sizning jadvalingizni qancha vaqtda tozalashini ko'rsatadi. 100 GB jadvalni 39 MB/s da faqat o'qish emas, yozish bilan tozalash bir soatdan ko'p.
3. **Resurslarni to'g'rilang.** Worker soni, har worker xotirasi (`autovacuum_work_mem`), buffer ring (`vacuum_buffer_usage_limit`), indekslar bo'yicha parallellik.
4. **Jadval darajasidagi istisnolar.** Katta va tez o'zgaradigan jadvallar uchun alohida chegara va cost sozlamalari.

Birinchi qadam eng muhimi: noto'g'ri tashxis bilan to'g'rilangan sozlama xavfli bo'lishi mumkin (I/O yuklamasi oshadi, natija esa yo'q).

## Chuqurroq: gorizont, tezlik, xotira va parallellik

### Gorizontni ushlab turuvchilar

VACUUM hamma snapshot'lar uchun ko'rinmas bo'lgan versiyalarni o'chiradi. Eng eski snapshot'ni quyidagilar ushlab turishi mumkin: uzoq ochiq tranzaksiya (ayniqsa `idle in transaction`), uzoq so'rov, `hot_standby_feedback` yoqilgan replikadagi uzoq so'rov, replication slot (ayniqsa mantiqiy yoki ishlamay qolgan), prepared tranzaksiya. Tekshirish so'rovlari:

```sql
select pid, state, xact_start, backend_xmin, now() - xact_start as age
from pg_stat_activity
where backend_xmin is not null or backend_xid is not null
order by xact_start;

select slot_name, active, xmin, catalog_xmin from pg_replication_slots;
select * from pg_prepared_xacts;
```

Bu so'rovlar boshqa sessiyalar va serverning global holatini ko'rsatadi, shuning uchun laboratoriyada (bitta sessiya) ularni ishga tushirmaymiz. Chora: uzoq tranzaksiyani tugatish, `idle_in_transaction_session_timeout` va `transaction_timeout` o'rnatish, keraksiz slot'ni o'chirish. Faqat shundan keyin VACUUM sozlamalarini ko'rib chiqing.

### Cost-based delay arifmetikasi

VACUUM sahifalarga tegganda cost to'playdi: buffer'da topilgan sahifa `vacuum_cost_page_hit` (1), diskdan o'qilgan `vacuum_cost_page_miss` (2), o'zgartirilgan (dirty) `vacuum_cost_page_dirty` (20). To'plangan cost limitga yetganda VACUUM `delay` ga uxlaydi. Qo'lda ishga tushirilgan VACUUM'da `vacuum_cost_delay` default 0: cheklov yo'q. Autovacuum'da `autovacuum_vacuum_cost_delay` 2 ms va `autovacuum_vacuum_cost_limit` -1 bo'lsa `vacuum_cost_limit` (200) ishlatiladi.

Sekundiga 1000 / 2 = 500 tsikl, har birida 200 cost: 100 000 cost/s. Bundan sahifa tezligi: faqat dirty bo'lsa 5000 sahifa/s (39 MB/s), disk miss bo'lsa 50 000 sahifa/s (391 MB/s), buffer hit bo'lsa 100 000 sahifa/s (781 MB/s). Haqiqiy vacuum bu holatlarning aralashmasi, shuning uchun amaldagi tezlik ancha kam. Birinchi laboratoriya bu hisobni `pg_settings` dan hisoblaydi.

Eng muhim nuqta: `autovacuum_vacuum_cost_limit` worker'lar orasida taqsimlanadi. 3 ta worker bo'lsa, har biri 67 ga yaqin cost oladi va umumiy tezlik o'zgarmaydi. Worker soni oshirilsa, har birining tezligi kamayadi. Shuning uchun katta jadvalni tez tozalash uchun `autovacuum_max_workers` ni emas, cost limitni oshirish (va delay'ni kamaytirish) kerak. Faqat jadval darajasida o'zining cost sozlamalari berilgan jadval taqsimotdan chiqariladi. 19 da `autovacuum_worker_slots` (default 16, server qayta ishga tushirilishini talab qiladi) worker'lar sonining yuqori chegarasini belgilaydi, `autovacuum_max_workers` (default 3) esa uni qayta ishga tushirmasdan o'zgartirish imkonini beradi.

Cost limit va delay'ni qanday tanlash: bu server I/O imkoniyatiga bog'liq. SSD'da va yetarli I/O zaxirasi bilan `autovacuum_vacuum_cost_limit` 1000 dan 2000 gacha ko'tarish odatiy. Natijani `pg_stat_progress_vacuum` bilan tekshiring: 19 da u `delay_time` (cost delay'ga ketgan vaqt) va `mode`, `started_by` ustunlarini ko'rsatadi. `delay_time` jami vaqtning katta ulushi bo'lsa, vacuum cheklov tufayli sekin, ya'ni cost limit ko'tarish yordam beradi.

### Xotira va indekslar bo'yicha o'tishlar

VACUUM dead tuple'larni TID store xotirasida to'playdi (30-dars). Xotira `maintenance_work_mem` (default 64MB) bilan, autovacuum'da esa `autovacuum_work_mem` bilan (default -1, ya'ni `maintenance_work_mem`) cheklanadi. TID store to'lsa, VACUUM to'xtab indekslarni tozalaydi va heap scan'ni davom ettiradi, ya'ni indekslar bir necha marta o'qiladi. Ko'p indeksli katta jadvalda bu eng qimmat qism. Xotirani ko'tarish o'tishlar sonini kamaytiradi, lekin har worker alohida ajratadi: 10 ta worker va 1GB `autovacuum_work_mem` 10 GB degani. `pg_stat_progress_vacuum` da `dead_tuple_bytes` va `max_dead_tuple_bytes` (19) bunga yaqinlashishni ko'rsatadi.

`vacuum_buffer_usage_limit` (default 2MB) VACUUM ishlatadigan buffer halqasi o'lchami. Katta jadvalda uni 16MB gacha ko'tarish shared_buffers'ni VACUUM bilan to'ldirmasdan tezlikni oshiradi. VACUUM (BUFFER_USAGE_LIMIT) bilan bir martalik o'zgartirish mumkin; 0 chegarani o'chiradi.

### Parallel VACUUM

`VACUUM (PARALLEL n)` indekslarni n ta qo'shimcha worker'da tozalaydi (har indeks bitta worker'ga beriladi, shuning uchun kamida ikkita indeks bo'lishi kerak). Jadvalning o'zi bitta jarayonda skanerlanadi. Katta jadvalda ko'p indeksli holatda bu vacuum vaqtini keskin qisqartiradi. 19 da `autovacuum_max_parallel_workers` (default 0) bilan parallel autovacuum yoqiladi; jadval darajasidagi `autovacuum_parallel_workers` esa faqat cheklash yoki o'chirish uchun (31-dars).

### Jadval darajasidagi sozlamalar

`ALTER TABLE ... SET (autovacuum_vacuum_scale_factor = 0, autovacuum_vacuum_threshold = 1000, ...)` global qiymatni faqat shu jadval uchun almashtiradi. Jadval darajasida o'zgartiriladiganlar: threshold va scale_factor (vacuum, insert, analyze), `autovacuum_vacuum_cost_delay`, `autovacuum_vacuum_cost_limit`, `autovacuum_freeze_min_age`, `autovacuum_freeze_table_age`, `autovacuum_freeze_max_age` (faqat kamaytirish), `autovacuum_enabled`, `fillfactor`. TOAST jadvaliga `toast.` prefiksi bilan alohida sozlama beriladi. Birinchi laboratoriyadagi hisobni ko'rib, ikkinchisida bu parametrlar qanday saqlanishini ko'ramiz.

### Maxsus holatlar

**Queue jadvali.** Kichik, lekin juda tez o'zgaradigan jadval: dead tuple chegarasi kichik bo'lishi (scale_factor 0, threshold bir necha ming), cost_delay 0 va fillfactor 70-90 bo'lishi kerak. Eng katta xavf: uzoq tranzaksiya, u bitta jadvalda minglab versiyalar to'planishiga olib keladi.

**Insert-only jadval.** UPDATE yo'q, dead tuple yo'q, lekin sahifalarni all-visible va all-frozen qilish kerak: insert threshold va insert scale_factor (31-dars) shuni ta'minlaydi. Qo'shimcha sozlama odatda kerak emas, ammo juda katta jadvalda scale_factor ni pasaytirish aggressive vacuum'ni kichik bo'laklarga bo'ladi.

**Ulkan jadval.** 19 da `autovacuum_vacuum_max_threshold` chegarani 100 million dead tuple bilan cheklaydi, ya'ni milliardlik jadval ham tozalashni 200 million emas, 100 million dead tupledan keyin boshlaydi. Jadval darajasida uni pastroq qilish mumkin. Partitioning bilan eski partitsiyani DROP qilish eng arzon tozalash.

## Misol: tezlikni hisoblash va jadval sozlamalari

Birinchi tajriba tezlikni sozlamalardan hisoblaydi: nazariy yuqori chegara har sahifa turi uchun. Hisob `pg_settings` dagi hozirgi qiymatlarga bog'liq.

```pg run
create view cost_params as
select
  (select setting::int from pg_settings where name = 'vacuum_cost_page_hit') as hit,
  (select setting::int from pg_settings where name = 'vacuum_cost_page_miss') as miss,
  (select setting::int from pg_settings where name = 'vacuum_cost_page_dirty') as dirty,
  case when (select setting::int from pg_settings where name = 'autovacuum_vacuum_cost_limit') = -1
       then (select setting::int from pg_settings where name = 'vacuum_cost_limit')
       else (select setting::int from pg_settings where name = 'autovacuum_vacuum_cost_limit') end as cost_limit,
  (select setting::numeric from pg_settings where name = 'autovacuum_vacuum_cost_delay') as delay_ms,
  (select setting::int from pg_settings where name = 'autovacuum_max_workers') as workers;

select * from cost_params;

select 'hit' as page_kind, hit as cost,
       round(cost_limit / (delay_ms / 1000) / hit) as pages_per_sec,
       round(cost_limit / (delay_ms / 1000) / hit * 8 / 1024) as mb_per_sec
from cost_params
union all
select 'miss', miss, round(cost_limit / (delay_ms / 1000) / miss), round(cost_limit / (delay_ms / 1000) / miss * 8 / 1024) from cost_params
union all
select 'dirty', dirty, round(cost_limit / (delay_ms / 1000) / dirty), round(cost_limit / (delay_ms / 1000) / dirty * 8 / 1024) from cost_params;

select cost_limit as total_limit, workers, round(cost_limit::numeric / workers) as limit_per_worker from cost_params;
```

```text
 hit | miss | dirty | cost_limit | delay_ms | workers
-----+------+-------+------------+----------+---------
 1   | 2    | 20    | 200        | 2        | 3
(1 row)

 page_kind | cost | pages_per_sec | mb_per_sec
-----------+------+---------------+------------
 hit       | 1    | 100000        | 781
 miss      | 2    | 50000         | 391
 dirty     | 20   | 5000          | 39
(3 rows)

 total_limit | workers | limit_per_worker
-------------+---------+------------------
 200         | 3       | 67
(1 row)
```

Hisob tasdiqlandi: bir worker uchun dirty sahifa 5000/s (39 MB/s), miss 50 000/s (391 MB/s), hit 100 000/s (781 MB/s). Default'larda 3 ta worker bo'lsa, umumiy 200 limit ularga 67 dan bo'linadi.

Ikkinchi tajriba autovacuum bilan bog'liq sozlamalar qaysi kontekstda (qayta ishga tushirish kerakmi yoki yo'qmi) o'zgartirilishini ko'rsatadi:

```pg run
select name, setting, unit, context
from pg_settings
where name in (
  'autovacuum_worker_slots', 'autovacuum_max_workers', 'autovacuum_naptime',
  'autovacuum_vacuum_cost_limit', 'autovacuum_vacuum_cost_delay', 'vacuum_cost_limit',
  'autovacuum_work_mem', 'maintenance_work_mem', 'vacuum_buffer_usage_limit',
  'autovacuum_max_parallel_workers', 'autovacuum_vacuum_max_threshold', 'vacuum_failsafe_age')
order by name;
```

```text
 name                            | setting    | unit | context
---------------------------------+------------+------+------------
 autovacuum_max_parallel_workers | 0          | NULL | sighup
 autovacuum_max_workers          | 3          | NULL | sighup
 autovacuum_naptime              | 60         | s    | sighup
 autovacuum_vacuum_cost_delay    | 2          | ms   | sighup
 autovacuum_vacuum_cost_limit    | -1         | NULL | sighup
 autovacuum_vacuum_max_threshold | 100000000  | NULL | sighup
 autovacuum_work_mem             | -1         | kB   | sighup
 autovacuum_worker_slots         | 16         | NULL | postmaster
 maintenance_work_mem            | 65536      | kB   | user
 vacuum_buffer_usage_limit       | 2048       | kB   | user
 vacuum_cost_limit               | 200        | NULL | user
 vacuum_failsafe_age             | 1600000000 | NULL | user
(12 rows)
```

`autovacuum_vacuum_cost_limit` = -1, ya'ni `vacuum_cost_limit` (200) ishlatiladi. Hamma autovacuum parametrlari `sighup`: qayta ishga tushirmasdan `pg_reload_conf()` bilan o'zgaradi. Istisno `autovacuum_worker_slots`: u `postmaster` konteksti, uning o'zgarishi server qayta ishga tushirilishini talab qiladi. `maintenance_work_mem` va `vacuum_buffer_usage_limit` sessiyada o'zgartiriladi (`user`), shuning uchun qo'lda VACUUM oldidan `SET` bilan berish mumkin; `autovacuum_work_mem` esa faqat konfiguratsiya fayli orqali.

Uchinchi tajriba jadval va TOAST sozlamalari qanday saqlanishini ko'rsatadi:

```pg run
create table big_log (id bigint primary key, body text);
alter table big_log set (
  autovacuum_vacuum_scale_factor = 0.01,
  autovacuum_vacuum_cost_limit = 1000,
  toast.autovacuum_vacuum_scale_factor = 0.02
);

select relname, reloptions from pg_class where relname = 'big_log';
select t.relname as toast_table_pattern, t.reloptions
from pg_class c join pg_class t on t.oid = c.reltoastrelid
where c.relname = 'big_log';

alter table big_log reset (autovacuum_vacuum_cost_limit);
select reloptions from pg_class where relname = 'big_log';
```

```text
 relname | reloptions
---------+-------------------------------------------------------------------------
 big_log | {autovacuum_vacuum_scale_factor=0.01,autovacuum_vacuum_cost_limit=1000}
(1 row)

 toast_table_pattern | reloptions
---------------------+---------------------------------------
 pg_toast_16384      | {autovacuum_vacuum_scale_factor=0.02}
(1 row)

 reloptions
---------------------------------------
 {autovacuum_vacuum_scale_factor=0.01}
(1 row)
```

Jadval va uning TOAST jadvali alohida saqlanadi: `toast.` prefiksi bilan berilgan sozlama `pg_toast_...` jadvalning `reloptions`'iga tushadi, asosiy jadvalniki o'zida qoladi. `RESET` bitta parametrni olib tashlaydi va jadval global qiymatga qaytadi.

Endi mashq. Starter jadvalga hech qanday sozlama bermaydi: vacuum chegarasi 1050, cost delay esa global 2 ms.

```pg run
create table hot_queue (id int primary key, state text, payload text);
insert into hot_queue select g, 'ready', 'x' from generate_series(1, 5000) g;
analyze hot_queue;
create table archive (id int primary key, note text);

create function opt(r regclass, name text, fallback text) returns text
language sql stable as $$
  select coalesce(
    (select split_part(o, '=', 2) from pg_class c, unnest(c.reloptions) o
     where c.oid = r and o like name || '=%'),
    fallback)
$$;

create view queue_settings as
select c.relname,
       c.reltuples::bigint as reltuples,
       opt(c.oid, 'autovacuum_vacuum_threshold', current_setting('autovacuum_vacuum_threshold'))::float8
         + opt(c.oid, 'autovacuum_vacuum_scale_factor', current_setting('autovacuum_vacuum_scale_factor'))::float8 * c.reltuples as vacuum_threshold,
       opt(c.oid, 'autovacuum_vacuum_cost_delay', current_setting('autovacuum_vacuum_cost_delay'))  as cost_delay,
       opt(c.oid, 'fillfactor', '100')::int as fillfactor
from pg_class c
where c.relname in ('hot_queue', 'archive');

-- Bu yerga ALTER TABLE yozing

select * from queue_settings order by relname;
```

```pg test
select 'hot_queue: vacuum chegarasi 1000 dan oshmaydi' as test,
       (select vacuum_threshold from queue_settings where relname = 'hot_queue') <= 1000 as ok;
select 'hot_queue: cost delay 0' as test,
       (select cost_delay from queue_settings where relname = 'hot_queue') = '0' as ok;
select 'hot_queue: fillfactor 50 dan 90 gacha' as test,
       (select fillfactor from queue_settings where relname = 'hot_queue') between 50 and 90 as ok;
select 'archive jadvaliga sozlama berilmagan' as test,
       (select reloptions from pg_class where relname = 'archive') is null as ok;
select 'global autovacuum_vacuum_cost_delay o''zgarmagan (2ms)' as test,
       current_setting('autovacuum_vacuum_cost_delay') = '2ms' as ok;
select 'hot_queue uchun autovacuum o''chirilmagan' as test,
       coalesce((select reloptions from pg_class where relname = 'hot_queue'), '{}')::text not like '%autovacuum_enabled=false%' as ok;
```

## Qachon qo'llamaslik kerak

- **Gorizontni tekshirmasdan sozlamaga o'tmang.** Uzoq tranzaksiya yoki eskirgan slot bo'lsa, cost limit va worker soni foyda bermaydi, I/O yuklamasi oshadi, bloat esa qoladi.
- **Cost limitni cheksiz oshirmang.** `autovacuum_vacuum_cost_delay = 0` yoki juda katta limit VACUUM'ni disk bandlik chegarasigacha yuklaydi va ilova so'rovlariga halaqit beradi. Faqat kichik, muhim jadvalda va I/O zaxirasi bor bo'lganda.
- **Hamma jadvalga bir xil agressiv sozlama bermang.** Katta, kam o'zgaradigan jadvalga tez-tez vacuum keraksiz ishdir. Istisnolar faqat tashxis qo'yilgan jadvallarga.
- **`autovacuum_work_mem` ni ko'p worker bilan juda katta qilmang.** Har worker alohida ajratadi.
- **Autovacuum'ni o'chirmang.** Wraparound himoyasi uni baribir ishga tushiradi (32-dars), qolgan jadvallar esa bloat qiladi.
- **VACUUM FULL yoki REPACK'ni muntazam sozlama o'rnida ishlatmang** (33-dars): ular bir martalik tuzatish, sababni yo'qotmaydi.

## Production'da

Monitoring tartibi: `pg_stat_progress_vacuum` va `pg_stat_autovacuum_scores` (19) bilan joriy ishni, `log_autovacuum_min_duration` (default 10 daqiqa) va 19 dagi `log_autoanalyze_min_duration` bilan tugagan ishlarni kuzating. Jurnalda "index scans: N" qatori N > 1 bo'lsa, xotira yetmayapti. `pages: ... removed` va "tuples: ... dead" qatorlari har vacuum nima o'chirganini ko'rsatadi. Jadvalning bloat o'sishi (33-dars) va `age(relfrozenxid)` (32-dars) grafiklari bilan birga bu to'liq manzara beradi.

Sozlamalarni bosqichma-bosqich o'zgartiring: avval bitta jadvalda jadval darajasida, natijani bir necha kun kuzating, keyin umumlashtiring. Global cost limit va delay `sighup` bilan o'zgaradi (qayta ishga tushirmasdan), shuning uchun tajriba qilish arzon. `autovacuum_worker_slots` esa server qayta ishga tushirilishini talab qiladi: uni oldindan zaxira bilan belgilang.

Yuk bo'yicha tavsiyalar: tez o'zgaradigan kichik jadval uchun scale_factor 0 va kichik threshold, katta jadval uchun scale_factor 0.01 dan 0.05 gacha (yoki 19 da max_threshold), insert-only jadval uchun insert scale_factor, ko'p indeksli katta jadval uchun parallel vacuum va yetarli xotira. Replikalar bilan ishlaganda `hot_standby_feedback` va slot'lar gorizontga ta'sir qilishini unutmang; uzoq tranzaksiyalar uchun taymaut qo'ying.

## Xulosa

- Avval tashxis: tozalash gorizontini uzoq tranzaksiya, replika, slot yoki prepared tranzaksiya ushlab tursa, hech qaysi autovacuum sozlamasi yordam bermaydi.
- Cost-based delay tezlikni cheklaydi: default'larda 200 cost, 2 ms delay va 20 cost'li dirty sahifa nazariy 5000 sahifa/s (39 MB/s) beradi; cost limit worker'lar orasida taqsimlanadi, shuning uchun worker sonini oshirish umumiy tezlikni oshirmaydi.
- Katta jadvalda indekslar bo'yicha o'tishlar sonini `maintenance_work_mem` / `autovacuum_work_mem` bilan, indekslarni tozalash vaqtini `VACUUM (PARALLEL n)` (19 da `autovacuum_max_parallel_workers`) bilan kamaytiring.
- Istisnolar uchun jadval darajasidagi sozlamalar: queue jadvalda scale_factor 0 va kichik threshold, cost_delay 0, fillfactor pasaytirilgan; TOAST uchun `toast.` prefiksi.
- O'zgartirishni bosqichma-bosqich qiling va `pg_stat_progress_vacuum` hamda autovacuum jurnali bilan tekshiring.
