---
n: 16
slug: jismoniy-tartib
title: "Jismoniy tartib: correlation, CLUSTER va tablespace"
summary: "Heap tartibsiz: qator qayerga tushsa, o'sha yerda turadi, indeks esa tartiblangan. Ikkisining mos kelish darajasi (pg_stats.correlation) range so'rovlar necha heap sahifasi o'qishini belgilaydi. Darsda correlation'ning ma'nosi va planner'ga ta'siri, bir xil jadval va indeksda 50 000 qatorli range so'rovning 43 va 787 buffer farqi, CLUSTER va PostgreSQL 19 dagi REPACK (USING INDEX) bilan jadvalni bir marta qayta tartiblash, tartib nega saqlanmasligi, hamda tablespace (fayllar qayerda turishi, qator tartibi emas) ko'rsatiladi."
duration: 60
sources:
  - id: pg-planner-stats
    note: "Planner statistikasi va pg_stats view'i: correlation ustuni (-1..+1, jismoniy va mantiqiy tartib bog'liqligi, qiymat ±1 ga yaqin bo'lsa index scan arzonroq baholanadi); CLUSTER va REPACK ... USING INDEX hujjatidagi 'Notes on Clustering' (bir martalik operatsiya, ANALYZE kerakligi)"
  - id: pg-storage
    note: "Database Physical Storage va Managing Databases bo'limlari: tablespace (pg_default, pg_global, CREATE TABLESPACE LOCATION, default_tablespace, temp_tablespaces, pg_tblspc), ALTER TABLE SET TABLESPACE; heap fayllari manzili"
  - id: winand
    note: "Use The Index, Luke: indeks tartibi va jadval tartibi farqi, clustered index tushunchasi boshqa bazalarda (jadvalning o'zi indeks tartibida saqlanadi); PostgreSQL'da bunday emasligi hujjat bo'yicha tekshirilgan"
quiz:
  - q: "Indekslangan id ustunining correlation qiymati 0.0002, jadvalning 4% qatorini oladigan range so'rov uchun planner nimani tanlashi mumkin?"
    options:
      - "Bitmap Heap Scan: mos TID'larni yig'ib olib, heap'ni sahifa tartibida o'qiydi"
      - "Oddiy Index Scan: indeks mavjud bo'lsa, correlation reja tanloviga ta'sir qilmaydi"
      - "Index Only Scan: correlation past bo'lsa, planner heap'ga bormaydigan rejani oladi"
      - "Reja tuzilmaydi: correlation juda past indeks ishlatilgan so'rov xato beradi"
    answer: 0
    explain: "Correlation nolga yaqin bo'lsa, indeks tartibidagi qatorlar heap bo'ylab sochilgan, oddiy Index Scan har qator uchun tasodifiy sahifaga boradi. Planner bunday hisobda Bitmap Heap Scan (yoki ketma-ket skan) arzonroq deb topadi. Laboratoriyada correlation 1 bo'lgan jadvalda Index Scan, nolga yaqin bo'lganida Bitmap Heap Scan tanlandi va 779 heap sahifasi o'qildi."
  - q: "orders jadvalini id bo'yicha CLUSTER qilmoqchisiz. Quyidagilardan qaysi biri to'g'ri?"
    options:
      - "Operatsiya jadvalga shared lock qo'yadi, shuning uchun yozuvlar to'xtamasdan davom etadi"
      - "Jadval o'z faylida joyida qayta tartiblanadi, shuning uchun qo'shimcha disk joyi kerak emas"
      - "CLUSTER jadvalning tartiblangan nusxasini yonida yaratadi, so'rovlar esa eski faylda qoladi"
      - "Jadval va indekslar yangidan yoziladi (bo'sh joy kerak), jadvalga ACCESS EXCLUSIVE qo'yiladi"
    answer: 3
    explain: "REPACK/CLUSTER jadvalni yangi faylga qayta yozadi: hujjat jadval va barcha indekslar yig'indisiga teng bo'sh joy talab qilishini aytadi. CONCURRENTLY berilmasa ACCESS EXCLUSIVE lock olinadi: o'qish ham, yozish ham to'xtaydi. Laboratoriyada CLUSTER'dan keyin relfilenode o'zgardi (yangi fayl)."
  - q: "50 000 qatorli jadval id bo'yicha CLUSTER qilindi (correlation 1). Keyin unga 20 000 ta tasodifiy tartibda id'li qator qo'shildi va ANALYZE bajarildi. Correlation nima bo'ladi?"
    options:
      - "1 bo'lib qoladi: CLUSTER tartibni keyingi INSERT'larda ham saqlab boradi"
      - "Pasayadi: CLUSTER bir martalik ish, yangi qatorlar tartib bo'yicha joylanmaydi"
      - "-1 ga tushadi: tasodifiy qo'shilgan qatorlar tartibni teskari qilib yuboradi"
      - "NULL bo'ladi: CLUSTER'dan keyingi INSERT correlation statistikasini o'chiradi"
    answer: 1
    explain: "Hujjat: clustering bir martalik operatsiya, keyingi o'zgarishlar tartiblanmaydi, yangi yoki o'zgargan qatorlar tartibga tushishga urinilmaydi. Laboratoriyada 20 000 qator qo'shilgach correlation 1 dan 0.5 dan pastga tushdi. Tartibni saqlash uchun davriy qayta klasterlash yoki fillfactor < 100 (o'zgargan qator shu sahifada qoladi) ishlatiladi."
  - q: "CLUSTER bajarilgandan keyin darhol pg_stats.correlation ko'rildi: qiymat avvalgidek (nolga yaqin) qoldi. Sabab?"
    options:
      - "CLUSTER aslida ishlamagan: correlation 1 ga chiqmagani jadval tartiblanmaganini ko'rsatadi"
      - "Statistika ANALYZE bilan yangilanadi, CLUSTER esa correlation qiymatini o'zi qayta hisoblamaydi"
      - "correlation'ni autovacuum launcher soatiga bir marta yangilaydi, shuncha kutish kerak"
      - "Jadvalda indeks yo'q, correlation esa indeksli ustunlar uchungina qayta hisoblanadi"
    answer: 1
    explain: "Hujjat: planner jadval tartibi haqidagi statistikani saqlaydi, shuning uchun REPACK'dan keyin ANALYZE tavsiya etiladi (REPACK (ANALYZE) opsiyasi ham bor), aks holda planner eski statistikaga qarab yomon reja tanlashi mumkin. Laboratoriyada CLUSTER'dan keyin correlation 0 ga yaqin qoldi, ANALYZE'dan keyin 1 bo'ldi."
  - q: "Tablespace nima uchun kerak?"
    options:
      - "Jadval qatorlarini diskda kerakli tartibda saqlash uchun, CLUSTER'ning doimiy ko'rinishi"
      - "Tez-tez o'qiladigan jadvallarni xotirada ushlab turadigan alohida kesh sifatida"
      - "Ma'lumot fayllari qaysi katalogda (qaysi diskda) turishini belgilash uchun"
      - "Bitta baza ichida obyektlarni nom bo'yicha ajratadigan bir nechta schema yuritish uchun"
    answer: 2
    explain: "Tablespace jadval va indeks fayllarini boshqa katalogga (masalan, tezroq yoki sig'imi katta diskka) joylashtiradi. Qator tartibi, correlation yoki sahifa tuzilishi o'zgarmaydi. Klaster yaratilganda ikkita tablespace tayyor: pg_default (bazalar uchun default) va pg_global (umumiy sistem kataloglari)."
  - q: "PostgreSQL 19 da CLUSTER va VACUUM FULL haqida to'g'ri jumla?"
    options:
      - "Ikkalasi ham PostgreSQL 19 dan olib tashlangan: ularni chaqirish sintaksis xatosi beradi"
      - "CLUSTER endi indeks bo'yicha tartiblamaydi, u jadvalni boshqa tablespace'ga ko'chiradi"
      - "VACUUM FULL jadvalni indeks bo'yicha tartiblaydi, CLUSTER esa tartiblamay joyni qaytaradi"
      - "Yangi REPACK buyrug'i ikkalasini birlashtiradi, eski buyruqlar esa moslik uchun saqlangan"
    answer: 3
    explain: "Release notes: REPACK VACUUM FULL va CLUSTER o'rnini egallaydi, eski buyruqlar moslik uchun saqlangan. CLUSTER hujjati uni 'REPACK ... USING INDEX ga ekvivalent' deb tavsiflaydi. CONCURRENTLY varianti ishning asosiy qismida SHARE UPDATE EXCLUSIVE lock bilan ishlaydi (ACCESS EXCLUSIVE faqat oxirgi almashtirishda), lekin hujjat ogohlantiradi: u MVCC-safe emas (eski snapshot'li tranzaksiya commit'dan keyin jadvalni bo'sh ko'rishi mumkin)."
  - q: "id ustuni uchun correlation -0.98. Bu nimani anglatadi?"
    options:
      - "Indeks buzilgan: manfiy correlation indeks tartibi heap bilan mos emasligini ko'rsatadi"
      - "Ustunda NULL ko'p: qiymat -1 ga yaqinlashgani sari NULL'lar ulushi ham oshib boradi"
      - "Jismoniy tartib mantiqiy tartibga deyarli teskari: index scan baribir arzon baholanadi"
      - "Statistika to'planmagan: manfiy qiymat ANALYZE hali ishlamaganini bildiruvchi belgi"
    answer: 2
    explain: "Correlation -1 dan +1 gacha. Hujjat: qiymat -1 yoki +1 ga yaqin bo'lsa index scan arzonroq baholanadi, chunki tasodifiy diskka murojaat kamayadi. Planner narxni correlation kvadrati orqali hisoblaydi, shuning uchun -0.98 va +0.98 teng. Nolga yaqin qiymat tartibsizlikni bildiradi."
task:
  title: "Jadvalni indeks tartibiga keltirish"
  prompt: |
    Starter `events` jadvalini yaratadi: 20000 qator, `created_at` ustuni 1 dan 20000 gacha, lekin qatorlar tasodifiy (deterministik) tartibda yozilgan. `created_at` ustunida indeks bor, correlation nolga yaqin. Vazifa: jadvalni shu indeks tartibida jismoniy qayta yozing va planner yangi tartibni ko'rsin.

    Talablar:

    - `events_ts_idx` jadvalning clustering indeksi sifatida belgilansin (`pg_index.indisclustered`);
    - `pg_stats` bo'yicha `created_at` correlation 0.99 dan yuqori bo'lsin;
    - jadvalda 20000 qator qolsin va indeks o'chirilmagan bo'lsin.
  lang: sql
  starter: |
    create table events (id int, created_at int, pad text) with (autovacuum_enabled = off);
    insert into events select g, g, repeat('e', 100) from generate_series(1, 20000) g order by md5(g::text);
    create index events_ts_idx on events (created_at);
    analyze events;

    select correlation from pg_stats where tablename = 'events' and attname = 'created_at';
  solution: |
    create table events (id int, created_at int, pad text) with (autovacuum_enabled = off);
    insert into events select g, g, repeat('e', 100) from generate_series(1, 20000) g order by md5(g::text);
    create index events_ts_idx on events (created_at);
    analyze events;

    cluster events using events_ts_idx;
    analyze events;

    select correlation from pg_stats where tablename = 'events' and attname = 'created_at';
  solutionNotes: |
    - `CLUSTER events USING events_ts_idx` jadvalni yangi faylga indeks tartibida qayta yozadi va indeksni clustering indeksi sifatida eslab qoladi (`indisclustered`). PostgreSQL 19 da bu `REPACK events USING INDEX events_ts_idx` bilan teng.
    - `CLUSTER` statistikani o'zi yangilamaydi: `pg_stats` dagi correlation eski qoladi. `ANALYZE events` (yoki `REPACK (ANALYZE)`) kerak: shundan keyin correlation 1 bo'ladi va planner range so'rovlarda Index Scan'ni arzon deb baholaydi.
    - Operatsiya jadvalga `ACCESS EXCLUSIVE` lock oladi va jadval hamda indekslar hajmicha bo'sh joy talab qiladi, shuning uchun production'da texnik oynada bajariladi yoki `REPACK (CONCURRENTLY)` (PostgreSQL 19) ishlatiladi.
    - Natija bir martalik: keyingi `INSERT` va `UPDATE`lar tartibni asta buzadi, shuning uchun davriy qayta klasterlash yoki `fillfactor < 100` kerak bo'lishi mumkin.
  checklist:
    - "events_ts_idx clustering indeksi sifatida belgilangan"
    - "Jadval qayta yozilgandan keyin ANALYZE bajarilgan"
    - "created_at correlation 0.99 dan yuqori"
    - "Qatorlar soni va indeks saqlangan"
---

## Muammo

Ikki jadval bir xil: 50 000 qator, 863 sahifa, `id` bo'yicha bir xil B-tree indeks. Ikkalasida ham `WHERE id BETWEEN 1000 AND 3000` (qatorlarning 4%) so'rovi bajariladi. Bittasida so'rov 43 buffer'ga murojaat qiladi, ikkinchisida 787 taga, ya'ni qariyb o'n sakkiz baravar ko'proq. Indeks bir xil, ma'lumot bir xil, farq faqat qatorlar jadvalga qaysi tartibda yozilganida.

Ikkinchi savol, tablespace haqida: jadvalni "boshqa diskka" ko'chirish nimani o'zgartiradi va nimani o'zgartirmaydi? Ko'pchilik uni jadval tartibi bilan aralashtiradi: "jadvalni indeks bo'yicha tartiblab qo'ydim, tablespace ham bor". Bu ikki mutlaqo boshqa mavzu. Bu dars ularni ajratadi.

## Asosiy g'oya

Heap'da qatorlarning tartibi yo'q. Yangi qator `INSERT` qilinganda FSM (12-dars) ko'rsatgan sahifaga yoki jadval oxiriga tushadi; `UPDATE` yangi versiyani qayerda joy bo'lsa shu yerga qo'yadi. B-tree indeks esa kalit bo'yicha tartiblangan va har yozuvda `ctid` (sahifa, line pointer) bor (9-dars). Range so'rovda indeks tartibida ketayotgan qatorlar heap'da bir-biriga yaqin turishi ham, butun jadvalga sochilgan bo'lishi ham mumkin.

Bu yaqinlik darajasi correlation. `pg_stats.correlation` ustuni (ANALYZE hisoblaydi) jismoniy va mantiqiy tartib orasidagi statistik bog'lanishni -1 dan +1 gacha beradi: +1 yoki -1 ga yaqin bo'lsa qatorlar deyarli tartibda joylashgan, nolga yaqin bo'lsa tartibsiz. Hujjat: qiymat ±1 ga yaqin bo'lsa index scan arzonroq baholanadi, chunki diskka tasodifiy murojaat kamayadi.

Jadvalni shunday qayta yozish mumkinki, qatorlar indeks tartibida turadi. Bu CLUSTER (PostgreSQL 19 da REPACK ... USING INDEX). Tablespace esa umuman boshqa o'q: u fayllar file system'ning qayerida turishini belgilaydi, qatorlar tartibini emas.

## Chuqurroq: correlation, CLUSTER va tablespace

### Correlation nima beradi

Range so'rov (`BETWEEN`, `<`, `ORDER BY ... LIMIT`) uchun index scan quyidagini qiladi: indeksdagi har mos yozuv uchun heap sahifasini o'qiydi. Correlation yuqori bo'lsa, ketma-ket yozuvlar bir sahifaga tushadi va bitta sahifa ko'p qator beradi. Past bo'lsa, har yozuv boshqa sahifaga olib boradi: 2000 qator uchun 2000 ga yaqin tasodifiy sahifa.

Planner buni qanday hisoblaydi (52 va 53-darslarda batafsil): index scan narxi ikki chekka qiymat orasida interpolyatsiya qilinadi, mukammal korrelyatsiyali holat (`min_IO_cost`) va mutlaqo tartibsiz holat (`max_IO_cost`), og'irligi esa correlation kvadrati (`costsize.c`). Shu sabab +0.98 va -0.98 bir xil narx beradi. Correlation past bo'lsa planner Bitmap Heap Scan'ni afzal ko'radi: u indeksdan hamma mos TID'larni yig'ib, ularni heap sahifa tartibida o'qiydi, tasodifiy sakrashni kamaytiradi, lekin baribir hamma kerakli sahifani o'qishi kerak. Qatorlar soni sahifalar sonidan ko'p bo'lib, hammasi sochilsa, ketma-ket skan ham arzon chiqadi.

Correlation faqat ustunning tartibi bilan o'lchanadi, har ustun uchun alohida. `serial` `id` yoki `created_at` ustunlari ko'pincha 1 ga yaqin (qatorlar kelish tartibida yoziladi). Tasodifiy UUID (v4) ustuni nolga yaqin. Vaqt bo'yicha tartiblanuvchi `uuidv7()` esa kattaligi bo'yicha o'sib boradi, shuning uchun correlation yuqori bo'ladi (95-darsda sxema dizayni). Qiymatlari tez-tez o'zgaradigan ustunlarda correlation vaqt o'tishi bilan pasayadi: UPDATE yangi versiyani boshqa sahifaga qo'yishi mumkin.

### CLUSTER va REPACK

`CLUSTER jadval USING indeks` jadvalni yangi faylga, indeks tartibida qayta yozadi. Hujjat tafsilotlari:

- jadvalga `ACCESS EXCLUSIVE` lock olinadi: operatsiya davomida o'qish ham, yozish ham to'xtaydi (65-dars);
- jadval va hamma indekslarning yangi nusxasi yoziladi, shuning uchun ularning yig'indisiga teng bo'sh joy kerak. Agar planner ketma-ket skan va saralashni tanlasa, jadval hajmicha vaqtinchalik fayl ham kerak bo'ladi;
- operatsiya bir martalik: keyingi `INSERT` va `UPDATE` tartibni saqlamaydi. Kerak bo'lsa buyruq takrorlanadi; `fillfactor` < 100 tartibni uzoqroq saqlaydi, chunki o'zgargan qator sahifada joy yetsa o'sha sahifada qoladi;
- planner statistikasi avtomatik yangilanmaydi: CLUSTER'dan keyin `ANALYZE` kerak.

PostgreSQL 19 da yangi `REPACK` buyrug'i `VACUUM FULL` va `CLUSTER` o'rnini egallaydi, eski buyruqlar moslik uchun qoldirilgan. `CLUSTER` hujjati uni `REPACK ... USING INDEX` ga ekvivalent deydi; `REPACK` `ANALYZE` va `VERBOSE` opsiyalarini ham beradi, jarayonni `pg_stat_progress_repack` ko'rsatadi. `REPACK (CONCURRENTLY)` ishning asosiy qismini `SHARE UPDATE EXCLUSIVE` lock bilan bajaradi, `ACCESS EXCLUSIVE` esa faqat oxirgi almashtirishda va odatda qisqa muddatga olinadi, lekin hujjat ogohlantiradi: u MVCC-safe emas (commit'dan keyin eski snapshot jadvalni bo'sh ko'rishi mumkin) va juda ko'p parallel o'zgarish bo'lsa (104 million atrofidagi qatordan ortiq) xato bilan tugaydi. VACUUM FULL, pg_repack va bloat haqida 33-darsda.

CLUSTER indeksni "clustering indeksi" sifatida eslab qoladi (`pg_index.indisclustered`; `ALTER TABLE ... CLUSTER ON`/`SET WITHOUT CLUSTER` bilan qo'lda boshqariladi). Indeks ko'rsatilmasa, shu belgilangan indeks ishlatiladi.

PostgreSQL'da jadval hamisha heap, har indeks undan alohida. Ba'zi boshqa bazalarda (Winand "Use The Index, Luke" da clustered index nomi bilan tasvirlanadi) jadvalning o'zi birlamchi kalit tartibida saqlanadi va doim tartibda turadi. PostgreSQL bunday qilmaydi: tartib kerak bo'lsa, CLUSTER bilan bir martalik yaratiladi.

### Tablespace

Tablespace file system'dagi katalog: PostgreSQL shu yerga ma'lumot fayllarini yozadi. Jadval, indeks va butun baza biror tablespace'ga biriktiriladi. Klaster yaratilganda ikkita tablespace tayyor: `pg_global` (faqat umumiy sistem kataloglari) va `pg_default` (template baza va, o'zgartirilmasa, hamma yangi bazalar uchun default). Yangi tablespace `CREATE TABLESPACE nom LOCATION '/yo/l'` bilan yaratiladi: katalog mavjud, bo'sh va PostgreSQL foydalanuvchisiga tegishli bo'lishi kerak, buni faqat superuser qila oladi. So'ng `CREATE TABLE ... TABLESPACE nom` yoki `default_tablespace` parametri bilan ishlatiladi; vaqtinchalik jadvallar va saralash fayllari uchun `temp_tablespaces`. `$PGDATA/pg_tblspc` ichida har yangi tablespace'ga symlink bor (5-dars).

`ALTER TABLE ... SET TABLESPACE` jadvalning fayllarini yangi tablespace'ga ko'chiradi; indekslar o'z-o'zidan ko'chmaydi, ular alohida ko'chiriladi. Hujjat ogohlantiradi: tablespace klasterning ajralmas qismi, uni boshqa klasterga ulab yoki alohida zaxiralab bo'lmaydi, uni yo'qotish butun klasterni ishdan chiqarishi mumkin.

Tablespace tezlikni qator tartibi orqali emas, faqat fayllar qaysi qurilmada turishi orqali o'zgartiradi: masalan, juda ko'p ishlatiladigan indeksni tez diskka, arxiv jadvalini arzon diskka qo'yish. Ko'p boshqariladigan bulut xizmatlarida o'z tablespace yaratishga ruxsat yo'q.

## Misol: correlation'ning narxi

Birinchi tajriba: ikki jadval, bir xil ma'lumot. `ordered` ga qatorlar id tartibida yoziladi, `scattered` ga deterministik aralash tartibda (`md5` bo'yicha saralab). `vacuum analyze` hint bit'larni o'rnatadi va statistikani yig'adi.

```pg run
create table ordered (id int, pad text) with (autovacuum_enabled = off);
create table scattered (id int, pad text) with (autovacuum_enabled = off);
insert into ordered select g, repeat('x', 100) from generate_series(1, 50000) g;
insert into scattered select g, repeat('x', 100) from generate_series(1, 50000) g order by md5(g::text);
create index ordered_id_idx on ordered (id);
create index scattered_id_idx on scattered (id);
vacuum analyze ordered;
vacuum analyze scattered;

select tablename, attname, round(correlation::numeric, 1) as correlation from pg_stats where tablename in ('ordered', 'scattered') and attname = 'id' order by tablename;
select pg_relation_size('ordered') / 8192 as ordered_pages, pg_relation_size('scattered') / 8192 as scattered_pages;
explain (analyze, buffers, costs off, timing off, summary off) select * from ordered where id between 1000 and 3000;
explain (analyze, buffers, costs off, timing off, summary off) select * from scattered where id between 1000 and 3000;
```

```text
 tablename | attname | correlation
-----------+---------+-------------
 ordered   | id      | 1.0
 scattered | id      | 0.0
(2 rows)

 ordered_pages | scattered_pages
---------------+-----------------
 863           | 863
(1 row)

Index Scan using ordered_id_idx on ordered (actual rows=2001.00 loops=1)
  Index Cond: ((id >= 1000) AND (id <= 3000))
  Index Searches: 1
  Buffers: shared hit=35 read=8
Planning:
  Buffers: shared hit=15

Bitmap Heap Scan on scattered (actual rows=2001.00 loops=1)
  Recheck Cond: ((id >= 1000) AND (id <= 3000))
  Heap Blocks: exact=779
  Buffers: shared hit=779 read=8
  ->  Bitmap Index Scan on scattered_id_idx (actual rows=2001.00 loops=1)
        Index Cond: ((id >= 1000) AND (id <= 3000))
        Index Searches: 1
        Buffers: shared read=8
Planning:
  Buffers: shared hit=9
```

Ikkala jadval 863 sahifa. `ordered` da correlation 1, `scattered` da nolga yaqin. Bir xil so'rov uchun planner turli reja tanladi: `ordered` da Index Scan, `scattered` da Bitmap Heap Scan va uning `Heap Blocks: exact=...` qatori 2001 qator uchun nechta heap sahifasi o'qilganini ko'rsatadi. Buffer murojaatlari soni (hit va read yig'indisi) ham farq qiladi: tartibli jadvalda 43 ta (35 hit va 8 read), sochilganida 787 ta (779 hit va 8 read).

Ikkinchi tajriba: CLUSTER. Sochilgan jadvalni indeks bo'yicha qayta yozamiz va correlation'ni ANALYZE'dan oldin va keyin kuzatamiz. Keyin yana 20 000 tasodifiy qator qo'shib, tartib qanchalik saqlanishini ko'ramiz.

```pg run
create table scattered (id int, pad text) with (autovacuum_enabled = off);
insert into scattered select g, repeat('x', 100) from generate_series(1, 50000) g order by md5(g::text);
create index scattered_id_idx on scattered (id);
vacuum analyze scattered;
create table fn as select pg_relation_filenode('scattered') as old;
select round(correlation::numeric, 1) as correlation from pg_stats where tablename = 'scattered' and attname = 'id';

cluster scattered using scattered_id_idx;
select pg_relation_filenode('scattered') <> (select old from fn) as rewritten;
select indisclustered from pg_index where indexrelid = 'scattered_id_idx'::regclass;
select round(correlation::numeric, 1) as correlation from pg_stats where tablename = 'scattered' and attname = 'id';

analyze scattered;
select round(correlation::numeric, 1) as correlation from pg_stats where tablename = 'scattered' and attname = 'id';
explain (analyze, buffers, costs off, timing off, summary off) select * from scattered where id between 1000 and 3000;

insert into scattered select g, repeat('y', 100) from generate_series(1, 20000) g order by md5(g::text || 'z');
analyze scattered;
select correlation < 0.5 as dropped from pg_stats where tablename = 'scattered' and attname = 'id';
```

```text
 correlation
-------------
 0.0
(1 row)

 rewritten
-----------
 t
(1 row)

 indisclustered
----------------
 t
(1 row)

 correlation
-------------
 0.0
(1 row)

 correlation
-------------
 1.0
(1 row)

Index Scan using scattered_id_idx on scattered (actual rows=2001.00 loops=1)
  Index Cond: ((id >= 1000) AND (id <= 3000))
  Index Searches: 1
  Buffers: shared hit=35 read=8
Planning:
  Buffers: shared hit=14 read=1

 dropped
---------
 t
(1 row)
```

CLUSTER'dan keyin `relfilenode` o'zgardi: jadval yangi faylga qayta yozildi. `indisclustered` rost. Lekin `pg_stats.correlation` ANALYZE'gacha eski qiymatda qoldi: CLUSTER statistikani yangilamaydi. ANALYZE'dan keyin correlation 1 bo'ldi va shu range so'rov endi Index Scan bilan bajarildi, buffer murojaatlari ancha kam. Oxirgi qadamda 20 000 ta tasodifiy tartibli qator qo'shilgach, correlation yana pastga tushdi: CLUSTER bir martalik.

Uchinchi tajriba: tablespace'lar. Bu muhitda yangi tablespace yaratib bo'lmaydi (CREATE TABLESPACE mavjud katalog va superuser talab qiladi), shuning uchun mavjudini ko'ramiz.

```pg run
create table t (id int);
select spcname from pg_tablespace order by spcname;
select tablename, tablespace from pg_tables where tablename = 't';
select reltablespace from pg_class where relname = 't';
select split_part(pg_relation_filepath('t'), '/', 1) as dir;
show default_tablespace;
show temp_tablespaces;
select t.spcname
from pg_class c
join pg_database d on d.datname = current_database()
join pg_tablespace t on t.oid = case when c.reltablespace = 0 then d.dattablespace else c.reltablespace end
where c.relname = 't';
```

```text
 spcname
------------
 pg_default
 pg_global
(2 rows)

 tablename | tablespace
-----------+------------
 t         | NULL
(1 row)

 reltablespace
---------------
 0
(1 row)

 dir
------
 base
(1 row)

 default_tablespace
--------------------

(1 row)

 temp_tablespaces
------------------

(1 row)

 spcname
------------
 pg_default
(1 row)
```

Faqat ikkita tablespace bor: `pg_default` va `pg_global`. Yangi jadvalning `pg_class.reltablespace` qiymati 0, ya'ni "bazaning default tablespace'i": `pg_tables` da `tablespace` NULL. Haqiqiy tablespace'ni baza (`pg_database.dattablespace`) orqali aniqlash mumkin: `pg_default`. Fayl yo'li `base/...` bilan boshlanadi: `pg_default` tablespace'i `$PGDATA/base` ichida. `default_tablespace` va `temp_tablespaces` bo'sh: ya'ni baza default'i ishlatiladi.

### Mashq: jadvalni indeks tartibiga keltirish

Starter `events` jadvalini aralash tartibda to'ldiradi: `created_at` correlation'i nolga yaqin. Vazifa: jadvalni `events_ts_idx` tartibida qayta yozing va statistikani yangilang.

```pg run
create table events (id int, created_at int, pad text) with (autovacuum_enabled = off);
insert into events select g, g, repeat('e', 100) from generate_series(1, 20000) g order by md5(g::text);
create index events_ts_idx on events (created_at);
analyze events;

select correlation from pg_stats where tablename = 'events' and attname = 'created_at';
```

```pg test
select 'events_ts_idx clustering indeksi' as test,
       (select indisclustered from pg_index where indexrelid = 'events_ts_idx'::regclass) as ok;
select 'created_at correlation 0.99 dan yuqori' as test,
       coalesce((select correlation from pg_stats where tablename = 'events' and attname = 'created_at'), 0) > 0.99 as ok;
select 'jadvalda 20000 qator' as test,
       (select count(*) from events) = 20000 as ok;
select 'indeks mavjud va yaroqli' as test,
       exists (select 1 from pg_index where indexrelid = 'events_ts_idx'::regclass and indisvalid) as ok;
```

## Qachon qo'llamaslik kerak

- Doim CLUSTER qilmang. Jadval qatorlarini indeks bo'yicha tartiblash faqat ma'lum bir indeks bo'yicha range so'rovlar yoki bitta kalit bilan ko'p qator oladigan so'rovlar ustun bo'lganda foyda beradi. Tasodifiy bitta qator qidiruvida tartibning ahamiyati yo'q (hujjat ham shunday deydi).
- Ish vaqtida CLUSTER, VACUUM FULL yoki oddiy REPACK ishga tushirmang: ularning hammasi `ACCESS EXCLUSIVE` lock oladi va jadval operatsiya davomida mavjud emas. Katta jadvalda bu soatlar bo'lishi mumkin. `REPACK (CONCURRENTLY)` ACCESS EXCLUSIVE lock'ni faqat oxirida qisqa oladi, lekin MVCC-safe emas va qo'shimcha resurs (replication slot, qo'shimcha WAL) talab qiladi.
- Bo'sh joy yetishmayotgan diskda CLUSTER qilmang: jadval va indekslarning to'liq yangi nusxasi kerak. Disk to'lib qolishi xavfi bor.
- Tartib bir martalik, deb tez o'zgaradigan jadvalda umid qilmang. Har UPDATE tartibni buzadi: bunday jadval uchun fillfactor < 100 va davriy qayta klasterlash yoki boshqa yechim (partitioning, 88-dars; ma'lumotni vaqt bo'yicha bo'lish) kerak.
- Faqat correlation past ekanini ko'rib CLUSTER'ga shoshilmang. Avval so'rov haqiqatan ko'p sahifa o'qiyotganini `EXPLAIN (ANALYZE, BUFFERS)` bilan tekshiring. Ustunga yaxshi mos indeks (masalan, covering indeks, 41-dars) yoki Index Only Scan muammoni jadvalni qayta yozmasdan hal qilishi mumkin.
- Tablespace'ni "tezlashtirish" vositasi deb o'ylamang. U faqat fayllar joyini o'zgartiradi; qurilma tezligi o'zgarmasa, ta'sir yo'q. Ko'p tablespace zaxiralash va tiklashni murakkablashtiradi.

## Production'da

- `pg_stats.correlation` ni tekshiring, lekin faqat so'rovlar bilan birga: `SELECT tablename, attname, correlation FROM pg_stats WHERE tablename = '...'`. Bu ustun bo'yicha range so'rovlar sekin bo'lsa va correlation nolga yaqin bo'lsa, CLUSTER nomzod. Ma'lumotlar vaqt bo'yicha yozilsa (loglar, hodisalar), `created_at` correlation'i tabiiy ravishda yuqori bo'ladi.
- Index-only scan (41-dars) yoki bitmap skanlar korrelyatsiyaga unchalik bog'liq emas; lekin oddiy Index Scan (ayniqsa ko'p qator qaytarganda) bog'liq. Aynan shu holat CLUSTER'dan foyda oladi.
- Qayta klasterlashni rejalang: operatsiya yuki kam oynada, yetarli disk joyi bilan (jadval va indekslar yig'indisi), oldin `pg_stat_progress_repack` yoki `VERBOSE` bilan qancha vaqt olishini sinab ko'ring. Operatsiyadan keyin `ANALYZE`.
- PostgreSQL 19 da yangi loyihalarda `REPACK`'ni ishlating: u bitta nom ostida VACUUM FULL, CLUSTER va CONCURRENTLY variantini beradi. `REPACK (CONCURRENTLY)` ishlatishdan oldin hujjatdagi cheklovlarni (MVCC-safe emas) o'qing.
- Tablespace'larni faqat aniq sabab bilan ishlating: disk to'lib borayotgan bo'lsa yoki juda tez/sekin qurilmalar bo'lsa. Barcha tablespace'lar zaxira va replikatsiyada ham hisobga olinishi kerak, replika xuddi shu yo'llarda katalog kutadi.
- `pg_tblspc` ichidagi symlinkni qo'lda o'zgartirmang. Hujjat: bu mumkin, lekin tavsiya etilmaydi va server ishlayotganida mutlaqo mumkin emas.

## Xulosa

- Heap tartibsiz; B-tree indeks tartiblangan. `pg_stats.correlation` (-1..+1) ular qanchalik mos kelishini ko'rsatadi, planner narxni correlation kvadrati bo'yicha baholaydi. Laboratoriyada bir xil range so'rov tartibli jadvalda 43, sochilgan jadvalda 787 buffer murojaati talab qildi.
- Correlation past bo'lsa planner Bitmap Heap Scan yoki ketma-ket skanni tanlaydi; CLUSTER (PostgreSQL 19 da `REPACK ... USING INDEX`) jadvalni indeks tartibida yangi faylga qayta yozadi.
- CLUSTER `ACCESS EXCLUSIVE` lock oladi, jadval va indekslar hajmicha bo'sh joy talab qiladi, bir martalik (keyingi o'zgarishlar tartibni buzadi: laboratoriyada correlation 1 dan 0.5 dan pastga tushdi) va statistikani o'zi yangilamaydi: `ANALYZE` kerak.
- PostgreSQL 19 da `REPACK` `VACUUM FULL` va `CLUSTER` o'rnini egallaydi (eski buyruqlar qolgan); `REPACK (CONCURRENTLY)` ACCESS EXCLUSIVE lock'ni faqat oxirida qisqa oladi, lekin MVCC-safe emas.
- Tablespace fayllar file system'da qayerda turishini belgilaydi (`pg_default`, `pg_global`, `CREATE TABLESPACE ... LOCATION`), qator tartibiga ta'sir qilmaydi. Keyingi modul: tranzaksiyalar va MVCC (17-dars).
