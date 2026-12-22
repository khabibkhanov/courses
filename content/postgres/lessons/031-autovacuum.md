---
n: 31
slug: autovacuum
title: "Autovacuum: threshold, scale factor, worker'lar va cost limit"
summary: "Autovacuum qachon va qaysi jadvalni tozalashni qanday hal qiladi: launcher va worker'lar, autovacuum_naptime, autovacuum_max_workers va worker_slots, vacuum threshold = min(max_threshold, threshold + scale_factor * reltuples), insert threshold (unfrozen sahifalar ulushi), analyze threshold, jadval darajasidagi storage parametrlar, wraparound uchun majburiy vacuum. autovacuum_vacuum_max_threshold. PostgreSQL 19 yangiliklari: jadvallarni scoring bilan tartiblash (pg_stat_autovacuum_scores), parallel autovacuum. Laboratoriyada chegaralarni hisoblash va reloptions."
duration: 50
sources:
  - id: pg-vacuum
    note: "Maintenance bo'limi 'The Autovacuum Daemon' va 'Autovacuum Prioritization': launcher/worker modeli, threshold formulalari (vacuum, insert, analyze), partitioned va temporary jadvallar, qulf to'qnashuvida autovacuum bekor qilinishi, scoring tizimi va pg_stat_autovacuum_scores"
  - id: pg-autovacuum-config
    note: "config.sgml 'Automatic Vacuuming': autovacuum, autovacuum_worker_slots (default 16), autovacuum_max_workers (3), autovacuum_naptime (1min), threshold va scale_factor default'lari, autovacuum_vacuum_max_threshold (100000000), cost_delay (2ms), score_weight va max_parallel_workers parametrlari"
  - id: rogov
    note: "Kitobdagi autovacuum bo'limi PostgreSQL 14 bo'yicha fon sifatida; bu darsdagi default'lar va formulalar PostgreSQL 19 config.sgml va maintenance.sgml bilan, natijalar laboratoriya bilan qayta tekshirilgan"
quiz:
  - q: "orders jadvalining pg_class.reltuples = 1 000 000. Global default'lar o'zgarmagan (threshold 50, scale factor 0.2). Autovacuum shu jadvalni VACUUM qilishi uchun qancha qator yangilanishi yoki o'chirilishi kerak?"
    options:
      - "50 ta: threshold yetarli"
      - "200 000 ta, chunki scale factor 0.2 jadval o'lchamiga ko'paytiriladi va threshold qo'shilmaydi"
      - "20% ga teng 200 000, lekin threshold 50 ham shartga kiradi, shuning uchun 200 050 dan oshganda"
      - "Jadvalning 20% i emas, faqat 100 000 000 dan ortiq o'zgarishda"
    answer: 2
    explain: "Formula: threshold + scale_factor * reltuples = 50 + 0.2 * 1 000 000 = 200 050. Natija autovacuum_vacuum_max_threshold (100 000 000) dan kichik, shuning uchun cheklov qo'llanmaydi. 100 000 000 dan ortiq o'zgarish kerak degan javob max threshold'ni yuqori chegara emas, shart deb noto'g'ri tushunadi."
  - q: "1 milliard qatorli jadvalda default'lar bilan autovacuum qachon ishga tushadi? (PostgreSQL 19)"
    options:
      - "200 000 050 o'zgarishdan keyin: faqat threshold va scale factor hisoblanadi"
      - "100 000 000 o'zgarishdan keyin: max threshold formula natijasini cheklab qo'yadi"
      - "Ishga tushmaydi: juda katta jadvallar default bo'yicha autovacuum'dan chiqarilgan"
      - "50 o'zgarishdan keyin: base threshold oshishi bilanoq vacuum boshlanib ketadi"
    answer: 1
    explain: "Formula min(max_threshold, 50 + 0.2 * 1e9) = min(100 000 000, 200 000 050) = 100 000 000. 19 hujjatida bu chegara default 100 000 000 deb berilgan va -1 bilan o'chiriladi. Cheklov bo'lmasa katta jadval 200 million dead tuple to'plagandan keyingina tozalanardi."
  - q: "Faqat INSERT qilinadigan log jadvali bor (UPDATE va DELETE yo'q). Bir marta VACUUM FREEZE bajarilgandan keyin autovacuum bu jadvalni insert threshold bo'yicha ancha kamroq ishga tushiradi. Sababi nima?"
    options:
      - "Insert threshold'ning scale factor qismi unfrozen sahifalar ulushiga ko'paytiriladi"
      - "FREEZE jadvalni butunlay frozen deb belgilab, autovacuum ro'yxatidan chiqarib tashlaydi"
      - "FREEZE shu jadval uchun `autovacuum_vacuum_insert_threshold` qiymatini -1 qilib qo'yadi"
      - "Frozen jadvalga INSERT bo'sh joyni qayta ishlatadi va insert hisoblagichi oshmaydi"
    answer: 0
    explain: "Insert threshold = base + scale_factor * reltuples * (unfrozen ulush), ulush 1 - relallfrozen / relpages. Hammasi frozen bo'lsa ulush 0 va chegara faqat base (default 1000). Yangi INSERT'lar unfrozen sahifalarni yaratadi va ulush o'sadi."
  - q: "postgresql.conf'da autovacuum = off. Jadvaldagi xid yoshi autovacuum_freeze_max_age ga yetdi. Nima bo'ladi?"
    options:
      - "Hech narsa: `autovacuum = off` majburiy wraparound vacuum'ni ham o'chirib qo'yadi"
      - "Server ogohlantirish yozadi, VACUUM'ni esa DBA qo'lda ishga tushirishi shart bo'ladi"
      - "Autovacuum wraparound'dan himoya uchun baribir majburiy vacuum boshlaydi"
      - "Server o'zini to'xtatadi va single-user rejimida VACUUM qilinishini kutadi"
    answer: 2
    explain: "Hujjat: autovacuum o'chirilgan bo'lsa ham, tizim transaction ID wraparound'ni oldini olish uchun autovacuum jarayonlarini ishga tushiradi. Bu vacuum qulf to'qnashuvida avtomatik bekor qilinmaydi (32-dars). Jadval darajasidagi autovacuum_enabled = false ham xuddi shunday istisno qiladi."
  - q: "Katta partitioned jadval yangi to'ldirildi, lekin so'rovlar yomon reja tanlaydi. Partitions doim autovacuum/autoanalyze bilan tozalanmoqda. Nega parent jadval statistikasi eskirgan?"
    options:
      - "Autovacuum partition'larga tegmay, faqat parent'ni tozalaydi, shuning uchun reja buziladi"
      - "autovacuum_naptime partitioned jadvallar uchun 24 soat, statistika hali yetib kelmagan"
      - "Parent statistikasi partition'lardan har soatda yig'iladi, muammo statistikada emas"
      - "Parent tuple saqlamaydi, autovacuum uni ANALYZE qilmaydi: buni qo'lda bajarish kerak"
    answer: 3
    explain: "Hujjat: autovacuum partitions'larni oddiy jadval kabi qayta ishlaydi, lekin partitioned parent'ning statistikasini yangilamaydi. Parent'ga ANALYZE'ni ilk to'ldirishdan keyin va ma'lumot taqsimoti sezilarli o'zgarganda qo'lda chaqirish kerak (88-dars)."
  - q: "PostgreSQL 19 autovacuum jadvallarni scoring bilan tartiblaydi. Eski (19 gacha) tartibga qaytish uchun nima qilish kerak?"
    options:
      - "`autovacuum_naptime`'ni 0 qilib, scoring hisoblanishiga vaqt qoldirmaslik"
      - "Hamma `autovacuum_*_score_weight` parametrlarini 0.0 qilib qo'yish"
      - "`autovacuum_max_workers`'ni 1 qilib, jadvallarni bittalab ishlash"
      - "`pg_stat_autovacuum_scores` view'ini o'chirib, scoring'ni to'xtatish"
    answer: 1
    explain: "Hujjat: oldingi strategiyaga (jadvallar pg_class'da ro'yxatlangan tartibda) qaytish uchun barcha weight parametrlari 0.0 qilinadi; aks holda ular tegishli komponent ballariga ko'paytiriladi. View faqat ma'lumot ko'rsatadi va tartibga ta'sir qilmaydi."
task:
  title: "Katta, tez o'zgaradigan jadval uchun jadval darajasidagi autovacuum"
  prompt: |
    `events` jadvalida 50 000 qator bor va u tez o'zgaradi. Global default'lar bilan uning vacuum chegarasi 50 + 0.2 * 50 000 = 10 050, analyze chegarasi 50 + 0.1 * 50 000 = 5 050: juda kech. Starter `av_opt` funksiyasi va `events_thresholds` view'sini yaratadi: u har jadval uchun joriy samarali chegaralarni (jadval darajasidagi `reloptions`, bo'lmasa global sozlama) hisoblaydi.

    Vazifa: faqat `events` jadvaliga `ALTER TABLE ... SET (...)` qo'llang, shunda `vacuum_threshold` va `analyze_threshold` ikkalasi ham 1000 dan oshmasin. `lookup` jadvaliga tegmang, global sozlamalarni o'zgartirmang, `autovacuum_enabled` ni o'chirmang.
  lang: sql
  starter: |
    create table events (id int primary key, kind text, payload text);
    insert into events select g, 'click', 'x' from generate_series(1, 50000) g;
    analyze events;
    create table lookup (id int primary key, name text);
    insert into lookup select g, 'n' || g from generate_series(1, 100) g;
    analyze lookup;

    create function av_opt(r regclass, opt text) returns float8
    language sql stable as $$
      select coalesce(
        (select split_part(o, '=', 2)::float8
         from pg_class c, unnest(c.reloptions) o
         where c.oid = r and o like opt || '=%'),
        current_setting(opt)::float8)
    $$;

    create view events_thresholds as
    select c.relname, c.reltuples::bigint as reltuples,
           least(av_opt(c.oid, 'autovacuum_vacuum_max_threshold'),
                 av_opt(c.oid, 'autovacuum_vacuum_threshold')
                 + av_opt(c.oid, 'autovacuum_vacuum_scale_factor') * c.reltuples) as vacuum_threshold,
           av_opt(c.oid, 'autovacuum_analyze_threshold')
                 + av_opt(c.oid, 'autovacuum_analyze_scale_factor') * c.reltuples as analyze_threshold
    from pg_class c
    where c.relname in ('events', 'lookup');

    -- Bu yerga ALTER TABLE yozing

    select * from events_thresholds order by relname;
  solution: |
    create table events (id int primary key, kind text, payload text);
    insert into events select g, 'click', 'x' from generate_series(1, 50000) g;
    analyze events;
    create table lookup (id int primary key, name text);
    insert into lookup select g, 'n' || g from generate_series(1, 100) g;
    analyze lookup;

    create function av_opt(r regclass, opt text) returns float8
    language sql stable as $$
      select coalesce(
        (select split_part(o, '=', 2)::float8
         from pg_class c, unnest(c.reloptions) o
         where c.oid = r and o like opt || '=%'),
        current_setting(opt)::float8)
    $$;

    create view events_thresholds as
    select c.relname, c.reltuples::bigint as reltuples,
           least(av_opt(c.oid, 'autovacuum_vacuum_max_threshold'),
                 av_opt(c.oid, 'autovacuum_vacuum_threshold')
                 + av_opt(c.oid, 'autovacuum_vacuum_scale_factor') * c.reltuples) as vacuum_threshold,
           av_opt(c.oid, 'autovacuum_analyze_threshold')
                 + av_opt(c.oid, 'autovacuum_analyze_scale_factor') * c.reltuples as analyze_threshold
    from pg_class c
    where c.relname in ('events', 'lookup');

    alter table events set (
      autovacuum_vacuum_scale_factor = 0.01,
      autovacuum_vacuum_threshold = 500,
      autovacuum_analyze_scale_factor = 0.01,
      autovacuum_analyze_threshold = 250
    );

    select * from events_thresholds order by relname;
  solutionNotes: |
    - Vacuum chegarasi `threshold + scale_factor * reltuples`: 500 + 0.01 * 50 000 = 1000, shuning uchun tekshiruv `<= 1000` ni qabul qiladi. Analyze: 250 + 0.01 * 50 000 = 750.
    - Katta jadvalda asosiy tuzatish `scale_factor`ni kamaytirish: threshold (50) 50 000 qatorli jadvalda ahamiyatsiz. Faqat threshold'ni kamaytirish yetmaydi.
    - Sozlamalar jadvalga `ALTER TABLE ... SET (...)` bilan yoziladi va `pg_class.reloptions` da saqlanadi; global `autovacuum_vacuum_scale_factor` esa 0.2 qoladi va boshqa jadvallarga ta'sir qilmaydi. Mashq aynan shuni tekshiradi.
    - `lookup` kichik va kam o'zgaradi: unga alohida sozlama kerak emas, global default yetadi. Hamma jadvalga bir xil agressiv sozlama berish ortiqcha vacuum yuklamasini beradi.
  checklist:
    - "events uchun vacuum_threshold 1000 dan oshmaydi"
    - "events uchun analyze_threshold 1000 dan oshmaydi"
    - "lookup jadvaliga sozlama berilmagan (reloptions bo'sh)"
    - "Global autovacuum_vacuum_scale_factor 0.2 qolgan, autovacuum_enabled o'chirilmagan"
---

## Muammo

`orders` jadvali 20 million qatorli, kuniga yuz minglab marta yangilanadi. Bir kuni so'rovlar sekinlashdi, jadval fayli ma'lumotdan ikki baravar katta. `pg_stat_user_tables` da `last_autovacuum` uch kun oldingi, `n_dead_tup` esa 4 million. Autovacuum yoqilgan, sozlamalar default. Boshqa jadval, 2000 qatorli `settings`, har daqiqa tozalanayotgandek: uning `autovacuum_count` si katta. Nega kichik jadval tez-tez, katta jadval kamdan-kam tozalanadi va buni qanday to'g'rilash mumkin?

Javob autovacuum qarorining formulasida: u har jadval uchun o'zgarishlar sonini jadval o'lchamiga bog'liq chegara bilan solishtiradi. Formulani, uning parametrlarini va PostgreSQL 19 qo'shgan o'zgarishlarni bilsangiz, kerakli jadvalga kerakli chegarani berasiz.

## Asosiy g'oya

### Launcher va worker'lar

Autovacuum bir nechta jarayondan iborat. Doimiy ishlaydigan **autovacuum launcher** (1-dars) bazalar bo'yicha ishni taqsimlaydi va **autovacuum worker** jarayonlarini ishga tushiradi. Launcher har bazada kamida `autovacuum_naptime` (default 1 daqiqa) ichida bitta worker ishga tushirishga harakat qiladi: N ta baza bo'lsa, yangi worker har `naptime / N` soniyada. Bir vaqtda ishlaydigan worker'lar soni `autovacuum_max_workers` (default 3) bilan cheklangan; worker'lar `autovacuum_worker_slots` (default 16) ta band qilingan uyadan olinadi. Laboratoriyada ko'rinadiki, `autovacuum_worker_slots` ning contexti `postmaster` (uni faqat restart o'zgartiradi), `autovacuum_max_workers` esa `sighup`: uni reload bilan slot'lar sonigacha oshirish mumkin. Slot sonidan katta `autovacuum_max_workers` ta'sir qilmaydi.

Worker o'z bazasidagi har jadvalni tekshiradi va kerak bo'lsa `VACUUM` va/yoki `ANALYZE` bajaradi. Bazada worker'lar soniga chegara yo'q, lekin ular boshqa worker bajargan ishni takrorlamaslikka harakat qiladi. Statistikaga tayanganligi uchun autovacuum `track_counts = on` bo'lishini talab qiladi.

### Qaror formulasi

Worker jadval uchun uch savolni beradi. Birinchisi: jadvalning `relfrozenxid` yoshi `autovacuum_freeze_max_age` (default 200 million) dan oshdimi? Ha bo'lsa, jadval doim vacuum qilinadi (32-dars). Aks holda ikkinchi savol: eskirgan tuple'lar yetarlimi?

```text
vacuum threshold = min(vacuum_max_threshold,
                       vacuum_threshold + vacuum_scale_factor * reltuples)
```

Bu yerda `reltuples` `pg_class` dagi qatorlar soni bahosi, `autovacuum_vacuum_threshold` default 50, `autovacuum_vacuum_scale_factor` default 0.2, `autovacuum_vacuum_max_threshold` default 100 000 000. O'zgarishlar (yangilangan va o'chirilgan tuple'lar) soni statistika tizimidan olinadi: u oxirgi vacuum'dan beri yig'ilgan hisoblagich. Hisoblagich eventually-consistent: har UPDATE, DELETE va INSERT'dan keyin kechikib yangilanadi.

Uchinchi savol faqat INSERT oladigan jadvallar uchun. Ularda dead tuple yo'q, lekin vacuum all-visible va all-frozen bitlarini qo'yishi kerak (index-only scan va freeze uchun, 12- va 41-darslar):

```text
insert threshold = insert_threshold
                 + insert_scale_factor * reltuples * (unfrozen ulush)
unfrozen ulush   = 1 - relallfrozen / relpages
```

Default'lar: `autovacuum_vacuum_insert_threshold` 1000, `autovacuum_vacuum_insert_scale_factor` 0.2. Ulush frozen sahifalar ko'paygan sari kamayadi: jadval to'liq frozen bo'lsa, faqat 1000 ta INSERT yetadi. Analyze uchun xuddi shunday: `autovacuum_analyze_threshold` (50) + `autovacuum_analyze_scale_factor` (0.1) * reltuples, taqqoslanadigan son esa INSERT, UPDATE va DELETE yig'indisi.

Katta jadvalda scale factor chegarani bo'rttiradi: 1 milliard qatorda 0.2 * 1e9 = 200 million dead tuple. `autovacuum_vacuum_max_threshold` shuni cheklaydi: formula natijasi 100 million dan oshmaydi. Bu parametr 19 hujjatida bor, -1 uni o'chiradi.

### Jadval darajasidagi sozlama

Deyarli hamma parametr jadval darajasida `ALTER TABLE ... SET (autovacuum_vacuum_scale_factor = 0.01)` bilan o'zgartiriladi (storage parameter, `pg_class.reloptions` da saqlanadi). Jadvalga berilgan qiymat global qiymatni almashtiradi, boshqa jadvallarga tegmaydi. TOAST jadvali uchun `toast.` prefiksi ishlatiladi. Kam o'zgaradigan lug'at jadvaliga tegmaslik, tez o'zgaradigan va katta jadvalga esa kichik scale factor berish odatiy yo'l.

`autovacuum_enabled = false` jadvalni autovacuum'dan chiqaradi, lekin wraparound uchun vacuum baribir ishlaydi. Hujjat qayd etadi: global `autovacuum = off` bo'lsa, jadvalning `autovacuum_enabled = true` qiymati uni qaytarmaydi.

## Chuqurroq: tartib, ish tezligi va cheklovlar

### 19 da jadvallar scoring bilan tartiblanadi

Worker avval bazani, keyin bazadagi jadvalni tanlaydi. Launcher wraparound xavfidagi bazalarni birinchi ishlaydi, aks holda eng uzoq vaqt tozalanmagan bazani. Baza ichida worker vacuum yoki analyze talab qilayotgan jadvallar ro'yxatini tuzadi va ularni ball bo'yicha tartiblaydi. Har jadvalning bali uning komponent ballarining maksimumi:

- `xid_score`: `relfrozenxid` yoshi `autovacuum_freeze_max_age` ga nisbatan; yosh `vacuum_failsafe_age` dan o'tgach keskin oshadi;
- `mxid_score`: multixact yoshi va a'zolar soni (26-dars) uchun xuddi shunday;
- `vacuum_score`: o'zgarishlar soni vacuum threshold'ga nisbatan;
- `vacuum_insert_score`: INSERT'lar soni insert threshold'ga nisbatan;
- `analyze_score`: analyze threshold'ga nisbatan.

Har komponent o'z `autovacuum_*_score_weight` parametriga (hammasi default 1.0) ko'paytiriladi. Hamma weight 0.0 bo'lsa tartib 19 gacha bo'lgandek jadvalning `pg_class` dagi ro'yxatiga qaytadi. Ball tegishli weight qiymatidan (default 1.0) oshsa, shu komponentning ishi bajarilishi kerak. `pg_stat_autovacuum_scores` view'si hozirgi bazadagi har jadvalning hozirgi ballarini beradi (ustunlar `score`, `xid_score`, `mxid_score`, `vacuum_score`, `vacuum_insert_score`, `analyze_score`, `do_vacuum`, `do_analyze`, `for_wraparound`). Hujjat ogohlantiradi: view worker'ning real ro'yxati bilan bir xil bo'lmasligi mumkin, chunki worker ro'yxatni boshqa paytda to'plagan.

### Parallel autovacuum (19)

`autovacuum_max_parallel_workers` (default 0) bitta autovacuum worker indekslarni tozalashda ishlatishi mumkin bo'lgan parallel worker'lar soni. Bu faqat index vacuum va index cleanup fazalari uchun (30-dars). Default 0 bo'lgani uchun parallel autovacuum o'chirilgan: uni yoqish uchun global `autovacuum_max_parallel_workers` ni oshirish kerak. Jadval darajasidagi `autovacuum_parallel_workers` (default -1, ya'ni global qiymat) uni jadval uchun kamaytiradi yoki 0 bilan o'chiradi. Real son `max_parallel_maintenance_workers` va indekslar soni bilan yana cheklanadi.

### Cost balansi va qulflar

`autovacuum_vacuum_cost_limit` va `autovacuum_vacuum_cost_delay` (default 2 ms) vacuum'ni I/O bo'yicha sekinlatadi (35-dars). Bir nechta worker ishlaganda cost limit ular orasida teng taqsimlanadi, shuning uchun umumiy I/O yuki worker'lar sonidan qat'i nazar o'zgarmaydi. Jadval darajasida `autovacuum_vacuum_cost_delay` yoki `autovacuum_vacuum_cost_limit` berilgan jadvallar bu balansga kirmaydi.

Autovacuum `SHARE UPDATE EXCLUSIVE` qulf bilan ishlaydi. Unga to'qnashadigan qulfni so'ragan sessiya (masalan `ALTER TABLE`) autovacuum'ni bekor qiladi va kutib qolmaydi. Istisno: wraparound uchun ishga tushirilgan autovacuum (uni `pg_stat_activity.query` oxiridagi `(to prevent wraparound)` yoki `pg_stat_progress_vacuum.started_by = autovacuum_wraparound` ajratadi) bekor qilinmaydi. Teskarisi ham xavfli: ANALYZE kabi to'qnashuvchi buyruqlarni doim ishga tushirib turish autovacuum'ning tugashiga to'sqinlik qilishi mumkin.

### Cheklovlar

- Partitioned jadval tuple saqlamaydi, shuning uchun autovacuum uni qayta ishlamaydi: partition'lar oddiy jadval kabi tozalanadi, lekin parent statistikasini hech kim yangilamaydi. Parent'ga ANALYZE'ni qo'lda chaqiring (88-dars).
- Temporary jadvalga autovacuum kira olmaydi: VACUUM va ANALYZE'ni sessiyadan chaqiring.
- `reltuples` `pg_class` dan olinadi va vacuum yoki analyze yangilagunicha eskirgan bo'lishi mumkin.

## Misol: chegaralarni hisoblash

Birinchi blok global default'larni `pg_settings` dan ko'rsatadi: qiymatlar, birliklar va qaysi context'da o'zgarishi.

```pg run
select name, setting, unit, context
from pg_settings
where name in ('autovacuum', 'autovacuum_worker_slots', 'autovacuum_max_workers',
               'autovacuum_naptime', 'autovacuum_vacuum_threshold',
               'autovacuum_vacuum_scale_factor', 'autovacuum_vacuum_max_threshold',
               'autovacuum_vacuum_insert_threshold', 'autovacuum_vacuum_insert_scale_factor',
               'autovacuum_analyze_threshold', 'autovacuum_analyze_scale_factor',
               'autovacuum_vacuum_cost_delay', 'autovacuum_vacuum_cost_limit',
               'autovacuum_freeze_max_age', 'autovacuum_max_parallel_workers')
order by name;
```

```text
 name                                  | setting   | unit | context
---------------------------------------+-----------+------+------------
 autovacuum                            | on        | NULL | sighup
 autovacuum_analyze_scale_factor       | 0.1       | NULL | sighup
 autovacuum_analyze_threshold          | 50        | NULL | sighup
 autovacuum_freeze_max_age             | 200000000 | NULL | postmaster
 autovacuum_max_parallel_workers       | 0         | NULL | sighup
 autovacuum_max_workers                | 3         | NULL | sighup
 autovacuum_naptime                    | 60        | s    | sighup
 autovacuum_vacuum_cost_delay          | 2         | ms   | sighup
 autovacuum_vacuum_cost_limit          | -1        | NULL | sighup
 autovacuum_vacuum_insert_scale_factor | 0.2       | NULL | sighup
 autovacuum_vacuum_insert_threshold    | 1000      | NULL | sighup
 autovacuum_vacuum_max_threshold       | 100000000 | NULL | sighup
 autovacuum_vacuum_scale_factor        | 0.2       | NULL | sighup
 autovacuum_vacuum_threshold           | 50        | NULL | sighup
 autovacuum_worker_slots               | 16        | NULL | postmaster
(15 rows)
```

Hammasi hujjatdagi default'lar bilan mos: `autovacuum_vacuum_cost_limit = -1` degani "umumiy `vacuum_cost_limit` ishlatiladi" (default 200, 35-dars), `autovacuum_max_parallel_workers = 0`, parallel autovacuum default'da o'chiq. Endi formula. Jadval o'lchami o'sgan sari default chegara qancha ulushga to'g'ri kelishini hisoblaymiz: to'rt jadval uchun `min(max_threshold, 50 + 0.2 * reltuples)`.

```pg run
select reltuples,
       least(current_setting('autovacuum_vacuum_max_threshold')::bigint,
             (current_setting('autovacuum_vacuum_threshold')::int
              + current_setting('autovacuum_vacuum_scale_factor')::float8 * reltuples)::bigint) as vacuum_threshold,
       (current_setting('autovacuum_vacuum_threshold')::int
        + current_setting('autovacuum_vacuum_scale_factor')::float8 * reltuples)::bigint as without_max_threshold,
       round(100.0 * least(current_setting('autovacuum_vacuum_max_threshold')::bigint,
             (current_setting('autovacuum_vacuum_threshold')::int
              + current_setting('autovacuum_vacuum_scale_factor')::float8 * reltuples)::bigint) / reltuples, 2) as pct_of_table
from (values (2000::bigint), (10000), (1000000), (100000000), (1000000000)) t(reltuples);
```

```text
 reltuples  | vacuum_threshold | without_max_threshold | pct_of_table
------------+------------------+-----------------------+--------------
 2000       | 450              | 450                   | 22.50
 10000      | 2050             | 2050                  | 20.50
 1000000    | 200050           | 200050                | 20.01
 100000000  | 20000050         | 20000050              | 20.00
 1000000000 | 100000000        | 200000050             | 10.00
(5 rows)
```

2000 qatorli jadvalda chegara 450 (22.5%), 10 000 qatorda 2050, bir million qatorda 200 050 (20%). Eng katta jadvalda max threshold ishga tushadi: 200 000 050 o'rniga 100 000 000 (10%). Shuning uchun 20 million qatorli `orders` da chegara 4 000 050: u haftalarcha yetmasligi mumkin, kichik `settings` jadvali esa tez-tez ishga tushadi: bu muammodagi savolning javobi. Endi `orders`ga o'xshash jadval va jadval darajasidagi sozlama.

```pg run
create table orders (id int primary key, status text, amount int);
insert into orders select g, 'new', g from generate_series(1, 10000) g;
analyze orders;

create function av_opt(r regclass, opt text) returns float8
language sql stable as $$
  select coalesce(
    (select split_part(o, '=', 2)::float8
     from pg_class c, unnest(c.reloptions) o
     where c.oid = r and o like opt || '=%'),
    current_setting(opt)::float8)
$$;

select av_opt('orders', 'autovacuum_vacuum_threshold')
       + av_opt('orders', 'autovacuum_vacuum_scale_factor') * reltuples as threshold_before
from pg_class where relname = 'orders';

alter table orders set (autovacuum_vacuum_scale_factor = 0.01, autovacuum_vacuum_threshold = 100);

select reloptions from pg_class where relname = 'orders';

select av_opt('orders', 'autovacuum_vacuum_threshold')
       + av_opt('orders', 'autovacuum_vacuum_scale_factor') * reltuples as threshold_after
from pg_class where relname = 'orders';
```

```text
 threshold_before
------------------
 2050
(1 row)

 reloptions
-----------------------------------------------------------------------
 {autovacuum_vacuum_scale_factor=0.01,autovacuum_vacuum_threshold=100}
(1 row)

 threshold_after
-----------------
 200
(1 row)
```

`av_opt` funksiyasi hujjatdagi qoidani takrorlaydi: jadval `reloptions` da qiymat bo'lsa, shu; bo'lmasa global sozlama. Sozlamadan oldin 10 000 qatorli jadval 2050 ta o'zgarishdan keyin vacuum qilinadi, `scale_factor = 0.01` va `threshold = 100` dan keyin esa 200. Sozlama `reloptions` da saqlangan.

Insert threshold'dagi unfrozen ulush ham `pg_class` da ko'rinadi: `relallfrozen` ustuni frozen sahifalar sonini beradi (32-dars).

```pg run
create table log_rows (id int primary key, body text);
insert into log_rows select g, repeat('x', 100) from generate_series(1, 10000) g;
vacuum log_rows;

select relpages, relallfrozen,
       round(1000 + 0.2 * reltuples * (1 - relallfrozen::numeric / relpages)) as insert_threshold
from pg_class where relname = 'log_rows';

vacuum (freeze) log_rows;

select relpages, relallfrozen,
       round(1000 + 0.2 * reltuples * (1 - relallfrozen::numeric / relpages)) as insert_threshold
from pg_class where relname = 'log_rows';
```

```text
 relpages | relallfrozen | insert_threshold
----------+--------------+------------------
 173      | 0            | 3000
(1 row)

 relpages | relallfrozen | insert_threshold
----------+--------------+------------------
 173      | 173          | 1000
(1 row)
```

Oddiy `VACUUM` sahifalarni all-visible qiladi, lekin frozen emas: unfrozen ulush 1, insert threshold 1000 + 0.2 * 10 000 = 3000. `VACUUM (FREEZE)` hamma sahifani frozen qildi (`relallfrozen = relpages`), ulush nolga tushdi va chegara 1000 ga qaytdi. Faqat INSERT oladigan jadval o'sganda ham har 1000 qatordan keyin vacuum chaqirilishi shundan: bu vacuum yangi sahifalarni frozen qiladi va aggressive vacuum'ning ishini kamaytiradi.

Nihoyat, 19 dagi `pg_stat_autovacuum_scores` view'ini laboratoriyada tekshiramiz. Hisoblagichlar laboratoriyada kechikadi, shuning uchun ballar emas, view mavjudligi va ustunlari ko'rsatiladi.

```pg run
select a.attnum, a.attname, format_type(a.atttypid, a.atttypmod) as type
from pg_attribute a
where a.attrelid = 'pg_stat_autovacuum_scores'::regclass and a.attnum > 0
order by a.attnum;
```

```text
 attnum | attname             | type
--------+---------------------+------------------
 1      | relid               | oid
 2      | schemaname          | name
 3      | relname             | name
 4      | score               | double precision
 5      | xid_score           | double precision
 6      | mxid_score          | double precision
 7      | vacuum_score        | double precision
 8      | vacuum_insert_score | double precision
 9      | analyze_score       | double precision
 10     | do_vacuum           | boolean
 11     | do_analyze          | boolean
 12     | for_wraparound      | boolean
(12 rows)
```

### Mashq: events jadvalini sozlash

Starter chegaralarni hisoblaydigan funksiya va view'ni yaratadi. Faqat `events` ga `ALTER TABLE ... SET` yozing: ikkala chegara 1000 dan oshmasin.

```pg run
create table events (id int primary key, kind text, payload text);
insert into events select g, 'click', 'x' from generate_series(1, 50000) g;
analyze events;
create table lookup (id int primary key, name text);
insert into lookup select g, 'n' || g from generate_series(1, 100) g;
analyze lookup;

create function av_opt(r regclass, opt text) returns float8
language sql stable as $$
  select coalesce(
    (select split_part(o, '=', 2)::float8
     from pg_class c, unnest(c.reloptions) o
     where c.oid = r and o like opt || '=%'),
    current_setting(opt)::float8)
$$;

create view events_thresholds as
select c.relname, c.reltuples::bigint as reltuples,
       least(av_opt(c.oid, 'autovacuum_vacuum_max_threshold'),
             av_opt(c.oid, 'autovacuum_vacuum_threshold')
             + av_opt(c.oid, 'autovacuum_vacuum_scale_factor') * c.reltuples) as vacuum_threshold,
       av_opt(c.oid, 'autovacuum_analyze_threshold')
             + av_opt(c.oid, 'autovacuum_analyze_scale_factor') * c.reltuples as analyze_threshold
from pg_class c
where c.relname in ('events', 'lookup');

-- Bu yerga ALTER TABLE yozing

select * from events_thresholds order by relname;
```

```pg test
select 'events: vacuum chegarasi 1000 dan oshmaydi' as test,
       (select vacuum_threshold from events_thresholds where relname = 'events') <= 1000 as ok;
select 'events: analyze chegarasi 1000 dan oshmaydi' as test,
       (select analyze_threshold from events_thresholds where relname = 'events') <= 1000 as ok;
select 'lookup jadvaliga sozlama berilmagan' as test,
       (select reloptions from pg_class where relname = 'lookup') is null as ok;
select 'global autovacuum_vacuum_scale_factor o''zgarmagan (0.2)' as test,
       current_setting('autovacuum_vacuum_scale_factor') = '0.2' as ok;
select 'events uchun autovacuum o''chirilmagan' as test,
       coalesce((select reloptions from pg_class where relname = 'events'), '{}')::text not like '%autovacuum_enabled=false%' as ok;
```

## Qachon qo'llamaslik kerak

- Global `autovacuum_vacuum_scale_factor` ni hamma jadval uchun 0.01 qilmang: har kichik jadval ham tez-tez vacuum bo'ladi, worker'lar band qoladi, haqiqiy muammoli jadval navbatga tushadi. Muammo bitta yoki bir nechta katta jadvalda bo'lsa, jadval darajasida sozlang.
- `autovacuum_max_workers` ni ko'paytirish vacuum'ni tezlashtirmaydi: cost limit worker'lar orasida bo'linadi, har worker sekinroq ishlaydi. Worker ko'p jadvallar bir vaqtda navbat kutganda va I/O zaxirasi bor bo'lgandagina foyda beradi (35-dars).
- `autovacuum_enabled = false` ni "bu jadval kam o'zgaradi" deb bermang. Wraparound vacuum baribir ishlaydi, lekin oraliqda bloat va eskirgan statistika to'planadi. Faqat bir martalik import jadvallarida va qo'lda boshqarilganda mantiqli.
- Hisoblagichlarga to'liq ishonmang: `n_dead_tup` va chegaralar baho. Aniq o'lchov kerak bo'lsa (33-dars), jadvalni o'lchab ko'ring.
- Parallel autovacuum default'da o'chiq (`autovacuum_max_parallel_workers = 0`). Bitta indeksli jadvalda uni yoqishdan foyda yo'q (30-dars).

## Production'da

- `pg_stat_user_tables`: `last_autovacuum`, `autovacuum_count`, `last_autoanalyze`, `n_dead_tup`, `n_ins_since_vacuum`, `n_mod_since_analyze`. Tez o'zgaradigan jadvallar uchun `last_autovacuum` yangiligini va `n_dead_tup / reltuples` ni kuzating.
- `pg_stat_autovacuum_scores` (19): `select relname, score, do_vacuum, do_analyze, for_wraparound from pg_stat_autovacuum_scores order by score desc limit 20;`. Ball 1.0 dan ancha katta jadvallar navbatda kutmoqda yoki worker yetishmayapti.
- Faol autovacuum'lar: `pg_stat_activity` da `backend_type = 'autovacuum worker'` va `pg_stat_progress_vacuum` (30-dars). Hamma uchta worker doim band bo'lsa va ballar baland bo'lsa, cost limit yoki worker'lar soni (va I/O imkoniyati) masalasi.
- Logda: `log_autovacuum_min_duration` (default 10 daqiqa, 19 da faqat vacuum uchun) va 19 da qo'shilgan `log_autoanalyze_min_duration`. Nolga qo'ysangiz, har autovacuum yoziladi: sozlash davrida foydali. Qulf to'qnashuvi sababli o'tkazib yuborilgan vacuum ham shu parametr -1 emas bo'lsa yoziladi.
- Sozlamani o'zgartirganda jadval darajasida `ALTER TABLE ... SET` ni afzal ko'ring va `pg_class.reloptions` ni vaqti-vaqti bilan ko'rib chiqing: qadimgi o'zgartirish yangi yuklamaga mos kelmasligi mumkin.

## Xulosa

- Autovacuum launcher har bazaga `autovacuum_naptime` ichida worker ishga tushiradi; bir vaqtda `autovacuum_max_workers` (default 3) ta ishlaydi, uyalar `autovacuum_worker_slots` (default 16) dan olinadi.
- Vacuum chegarasi: `min(max_threshold, threshold + scale_factor * reltuples)`: default'da 50 + 20% jadval hajmi, 19 da 100 million bilan cheklangan. Insert chegarasi unfrozen ulushga bog'liq, analyze chegarasi alohida.
- Katta, tez o'zgaradigan jadvalga `ALTER TABLE ... SET` bilan kichik scale factor bering; global sozlamani hamma jadvalga bir xil qo'ymang.
- 19 da jadvallar ball bo'yicha tartiblanadi (`pg_stat_autovacuum_scores`, `*_score_weight`) va indekslar parallel tozalanishi mumkin (`autovacuum_max_parallel_workers`, default 0).
- Wraparound uchun vacuum autovacuum o'chirilganda ham ishlaydi va qulf to'qnashuvida bekor qilinmaydi; partitioned parent'ga ANALYZE qo'lda kerak.
- Keyingi dars: freeze, aggressive vacuum va failsafe.
