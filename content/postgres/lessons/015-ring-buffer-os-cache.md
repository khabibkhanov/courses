---
n: 15
slug: ring-buffer-os-cache
title: "Ring buffer, OS page cache va double buffering"
summary: "Katta ketma-ket skan, VACUUM va ommaviy yozuv (COPY, CREATE TABLE AS) shared buffers'ni butunlay almashtirib yubormasligi uchun PostgreSQL ularga kichik ring buffer (buffer access strategy) beradi. Darsda ring turlari va o'lchamlari (PostgreSQL 19 da bulkread ring io concurrency'ga ham bog'liq), threshold qoidasi (jadval shared_buffers'ning to'rtdan biridan katta), pg_stat_io dagi reuses, shuningdek shared buffers ustidagi OS page cache, double buffering, 'shared read' nega diskni anglatmasligi va effective_cache_size'ning faqat planner uchun ekani ko'rsatiladi."
duration: 60
sources:
  - id: src-buffer
    note: "src/backend/storage/buffer/README 'Buffer Ring Replacement Strategy' (ketma-ket skan, VACUUM, ommaviy yozuv uchun halqa, dirty buffer'ni halqadan chiqarish) va freelist.c dagi GetAccessStrategy; heapam.c dagi nblocks > NBuffers / 4 sharti"
  - id: pg-resources
    note: "Konfiguratsiya bo'limi 'Resource Consumption': shared_buffers (25% va 40% haqida), vacuum_buffer_usage_limit, effective_cache_size, effective_io_concurrency, io_combine_limit, debug_io_direct; VACUUM'ning BUFFER_USAGE_LIMIT opsiyasi; monitoring bo'limidagi pg_stat_io (context, reuses, evictions)"
  - id: rogov
    note: "PostgreSQL 14 Internals: buffer ring, OS keshi bilan ikki karra keshlash tushunchasi uchun umumiy fon; ring o'lchamlari va barcha raqamlar PostgreSQL 19 manba kodi va laboratoriyasidan qayta tekshirilgan"
quiz:
  - q: "Soat 03:00 da 40 GB jadvalni to'liq o'qiydigan hisobot ketma-ket skan (Seq Scan) bilan ishlaydi, shared_buffers = 8GB. Ertalab OLTP so'rovlar sekinlashmaydi. Buning asosiy sababi nima?"
    options:
      - "Hisobot indeks orqali ishlaydi va shared buffers'ni ishlatmaydi"
      - "Katta ketma-ket skan butun shared buffers'ga emas, o'ziga ajratilgan kichik ring buffer'ga sahifa o'qiydi va uni qayta-qayta ishlatadi, shuning uchun boshqa foydali sahifalarni siqib chiqarmaydi"
      - "PostgreSQL katta jadvallarni umuman keshlamaydi"
      - "Hisobot OS keshiga to'g'ridan-to'g'ri yozadi"
    answer: 1
    explain: "Jadval shared_buffers'ning to'rtdan biridan katta bo'lsa (bu yerda 2 GB dan), heap skan bulk-read strategiyasini oladi: sahifalar kichik halqa buffer'larida aylanadi. Laboratoriyada 5000 sahifalik jadval ketma-ket o'qilgach keshda atigi 98 sahifa qoldi, 'normal' strategiya bilan o'qiladigan kichik jadval esa to'liq (18 ta) keshga tushdi. Aks holda kecha hisobot butun keshni o'zining bir martalik sahifalari bilan to'ldirardi."
  - q: "shared_buffers = 8GB. Jadval hajmi qanchadan oshganda ketma-ket skan ring (bulk-read) strategiyasini ishlatadi?"
    options:
      - "256 KB dan"
      - "1 GB dan"
      - "2 GB dan (shared_buffers ning to'rtdan biri)"
      - "Hech qachon: ring faqat VACUUM uchun"
    answer: 2
    explain: "heapam.c: nblocks > NBuffers / 4 bo'lsa strategiya yoqiladi (sinxron skan ham shu shart bilan). 8GB = 1 048 576 buffer, to'rtdan biri 262 144 blok, ya'ni 2 GB. 128MB shared_buffers da chegara 4096 blok (32 MB), laboratoriyada 5000 sahifalik jadval chegaradan oshdi."
  - q: "EXPLAIN (ANALYZE, BUFFERS) 'shared read=5000' ko'rsatdi va so'rov juda tez bajarildi. Bu qanday bo'lishi mumkin?"
    options:
      - "'read' PostgreSQL kesh'idan o'qish degani"
      - "'read' shared buffers'da topilmay, fayldan o'qish so'rovi berilganini bildiradi; sahifalar OS page cache'da turgan bo'lsa, bu o'qish yadro keshidan, diskka tegmasdan bajariladi"
      - "'read' har doim SSD tezligini anglatadi"
      - "EXPLAIN 'read' ni oldindan taxmin qiladi, haqiqatda o'qimaydi"
    answer: 1
    explain: "PostgreSQL ikkinchi darajadagi keshni (OS page cache) ko'rmaydi: shared buffers'da topilmagan sahifa uchun read() chaqiradi va yadro uni o'z keshidan yoki diskdan beradi. Farqlash uchun track_io_timing (I/O kutish vaqtlari) yoki tizim darajasidagi vositalar kerak. 'hit' esa faqat shared buffers'dagi topilmalarni sanaydi."
  - q: "effective_cache_size = 24GB qilib o'zgartirildi. Bu server xotirasida nima o'zgartiradi?"
    options:
      - "24 GB shared memory ajratadi"
      - "OS page cache uchun 24 GB zaxiralaydi"
      - "Hech narsa ajratmaydi va zaxiralamaydi: faqat planner indeks skan narxini baholashda 'diskli kesh shuncha katta' deb hisoblaydi"
      - "shared_buffers ni 24 GB ga ko'taradi"
    answer: 2
    explain: "Hujjat: effective_cache_size faqat taxmin uchun; shared memory hajmiga ta'sir qilmaydi, yadro keshini zaxiralamaydi. Yuqori qiymat indeks skan ehtimolini oshiradi, past qiymat ketma-ket skan ehtimolini. Qiymat shared_buffers va OS keshining PostgreSQL ma'lumotiga tegishli qismi yig'indisiga yaqin bo'lishi kerak (52-dars)."
  - q: "CREATE TABLE copy1 AS SELECT * FROM src bajarildi. Laboratoriyada jadval 4416 sahifa bo'ldi, keshda esa 2048 tasi qoldi va ularning 2032 tasi dirty edi. Bu nimani ko'rsatadi?"
    options:
      - "Jadvalning qolgan sahifalari yo'qolgan"
      - "CTAS 16 MB li bulk-write ring ishlatadi (128MB buffer'ning 1/8 qismidan ko'p emas); ring to'lganda eski sahifalar (dirty bo'lsa avval yozilib) siqib chiqarildi, keshda esa ring hajmi qoldi"
      - "CTAS jadvalni faqat indeks sifatida saqlaydi"
      - "Dirty sahifalar hech qachon diskka yozilmaydi"
    answer: 1
    explain: "Ommaviy yozuvlar (COPY IN, CREATE TABLE AS) 16 MB ring ishlatadi, lekin shared_buffers ning 1/8 qismidan ko'p emas: 128MB uchun ikkalasi ham 2048 buffer. Halqadan chiqqan sahifalar avval diskka yozilgan, keshda esa faqat halqaning so'nggi buffer'lari qoladi (ularning ko'pi hali dirty). VACUUM va bulk-read'dan farqli, bu ring WAL flush'lariga ko'proq to'sqinlik qilmasligi uchun kattaroq."
  - q: "Hamma qatorni yangilaydigan katta UPDATE (har sahifa o'zgaradi) ring buffer bilan ishlaganda nima bo'ladi?"
    options:
      - "Ring tezlikni oshiradi, chunki sahifalar qayta ishlatiladi"
      - "Ring o'lchamini avtomatik 16 GB ga oshiradi"
      - "UPDATE ring bilan ishlay olmaydi va xato beradi"
      - "Halqadagi buffer'lar doim dirty bo'ladi, shuning uchun ring amalda oddiy strategiyaga aylanadi (README)"
    answer: 3
    explain: "README: dirty bo'lgan va LSN'i yangilangan ring buffer'ini qayta ishlatishdan oldin WAL'ni yozish va flush qilish kerak bo'lardi, shuning uchun bunday buffer halqadan chiqariladi va keyin oddiy clock sweep tanlaydi. Ring faqat o'qiydigan (yoki ko'pi bilan hint bit yozadigan) skanlar uchun yaxshi ishlaydi; hamma sahifani o'zgartiradigan UPDATE/DELETE'da ring samarasiz."
  - q: "Server 64 GB RAM'da, shared_buffers = 48GB (75%). Nega bu odatda yomon g'oya?"
    options:
      - "Hamma jadval avtomatik ikki nusxada saqlanadi"
      - "PostgreSQL OS page cache'ga ham tayanadi: shared buffers'ga ko'p xotira berilsa, OS keshi va boshqa ehtiyojlarga (backend'lar, work_mem) joy kam qoladi; hujjat 40% dan ortig'i kamdan-kam yaxshiroq ishlashini aytadi"
      - "PostgreSQL 32 GB dan katta shared_buffers'ni ishga tushirolmaydi"
      - "RAM'ning 75% ni ishlatish OS tomonidan taqiqlangan"
    answer: 1
    explain: "Hujjat dedicated server uchun 25% dan boshlashni tavsiya qiladi; 40% dan ortiq ajratish kamdan-kam yaxshiroq ishlaydi, chunki PostgreSQL OS keshiga ham tayanadi. Bundan tashqari backend'lar (work_mem, maintenance_work_mem) va OS'ning o'zi xotira talab qiladi, katta shared_buffers esa max_wal_size ni ham oshirishni talab qiladi. Aniq qiymat ish yukiga bog'liq."
  - q: "Ikki karra keshlash (double buffering) nima?"
    options:
      - "Bir sahifa ham shared buffers'da, ham OS page cache'da bo'lishi mumkin: bir xil ma'lumot ikki joyda xotira egallaydi, shuning uchun samarali kesh hajmi ikki keshning yig'indisidan kam"
      - "Har sahifa shared buffers'da ikki marta saqlanadi"
      - "Har UPDATE ikki marta yoziladi"
      - "Ikkita PostgreSQL nusxasi bir kesh'ni bo'lishadi"
    answer: 0
    explain: "PostgreSQL fayllarga oddiy read()/write() bilan murojaat qiladi, yadro ularni o'z page cache'ida ushlab turadi (to'g'ridan-to'g'ri I/O faqat tadqiqot uchun: debug_io_direct, hujjatga ko'ra hozircha unumdorlikni pasaytiradi). Natijada issiq sahifa ikki joyda bo'lishi mumkin. Bundan foyda ham bor: PostgreSQL qayta ishga tushganda shared buffers bo'shaydi, OS keshi esa saqlanib qoladi."
task:
  title: "VACUUM halqasini toraytirish"
  prompt: |
    Starter 22000 qatorli `scan_demo` jadvalini (4400 sahifa) yaratadi, uni keshdan chiqaradi va oddiy `VACUUM` bajaradi. VACUUM o'zining ring buffer'i orqali sahifalarni o'qiydi, uning o'lchami `vacuum_buffer_usage_limit` (default 2MB) bilan belgilanadi. Starter oxirida jadvalning shared buffers'da qolgan sahifalar sonini chiqaradi. Vazifa: VACUUM'ni shunday o'zgartiringki, jadvalning keshdagi sahifalari soni 64 dan oshmasin, lekin 0 ham bo'lmasin.

    Talablar:

    - VACUUM `BUFFER_USAGE_LIMIT` opsiyasi bilan chaqirilsin (ring 512 KB dan kichik);
    - jadvalning asosiy fork'idan shared buffers'da 1 dan 64 gacha buffer qolsin;
    - jadvalda 22000 qator bo'lsin va sahifalar soni o'zgarmasin.
  lang: sql
  starter: |
    create extension pg_buffercache;
    create table scan_demo (id int, pad text) with (autovacuum_enabled = off);
    insert into scan_demo select g, repeat('x', 1500) from generate_series(1, 22000) g;
    checkpoint;
    select * from pg_buffercache_evict_relation('scan_demo');

    vacuum scan_demo;

    select count(*) as cached
    from pg_buffercache
    where relfilenode = pg_relation_filenode('scan_demo') and relforknumber = 0;
  solution: |
    create extension pg_buffercache;
    create table scan_demo (id int, pad text) with (autovacuum_enabled = off);
    insert into scan_demo select g, repeat('x', 1500) from generate_series(1, 22000) g;
    checkpoint;
    select * from pg_buffercache_evict_relation('scan_demo');

    vacuum (buffer_usage_limit '256kB') scan_demo;

    select count(*) as cached
    from pg_buffercache
    where relfilenode = pg_relation_filenode('scan_demo') and relforknumber = 0;
  solutionNotes: |
    - VACUUM jadvalni shared buffers'ni to'ldirmaslik uchun ring buffer orqali o'qiydi. Ring o'lchami default'da `vacuum_buffer_usage_limit = 2MB`: 2 MB / 8 KB = 256 buffer, starter shuni ko'rsatadi.
    - `VACUUM (BUFFER_USAGE_LIMIT '256kB')` ringni 256 KB / 8 KB = 32 buffer'ga torayatadi. Ruxsat etilgan eng kichik qiymat 128 kB, `0` esa ringni butunlay o'chiradi (VACUUM istalgancha shared buffers ishlatadi).
    - Kichik ring boshqa foydali sahifalarni kamroq siqib chiqaradi, lekin VACUUM sekinroq bo'lishi mumkin: hujjat kattaroq qiymat VACUUM'ni tezlashtirishini, lekin keshdan ko'p sahifa chiqarishini aytadi. Qiymat shu ikki narsa orasidagi kelishuv.
    - Opsiyani chaqiruvga bering (bitta so'rov uchun) yoki `vacuum_buffer_usage_limit` ni o'zgartiring (sessiya yoki server uchun).
  checklist:
    - "VACUUM BUFFER_USAGE_LIMIT opsiyasi bilan chaqirilgan"
    - "Jadvalning keshdagi sahifalari 1 dan 64 gacha"
    - "Jadval qayta yaratilmagan: 22000 qator va sahifalar soni saqlangan"
---

## Muammo

Kechasi hisobot 40 GB jadvalni boshidan oxirigacha o'qiydi. Ertalab foydalanuvchilar shikoyat qiladi: so'rovlar sekin, chunki "kesh sovub qoldi". Agar hisobot 40 GB sahifani shared buffers orqali o'tkazganda ularning hammasi keshga kirsa, bir kechada eng issiq sahifalar (buyurtmalar, foydalanuvchilar, indekslarning yuqori darajalari) bir martalik hisobot sahifalari bilan almashtirilib ketardi. 14-darsda ko'rdikki, clock sweep usage count past sahifalarni chiqaradi, lekin bir martalik oqim ularni juda tez-tez almashtirishga majbur qiladi.

Ikkinchi muammo: `shared_buffers` ni 8 GB qildingiz, `EXPLAIN (ANALYZE, BUFFERS)` esa baribir `shared read=...` ko'rsatadi va so'rov diskni hatto sezmagandek tez. Server xotirasi "free" da bo'sh emas. Uchinchi, "ko'proq shared_buffers doim yaxshi" degan fikr: hujjat 25% dan boshlashni va 40% dan oshirmaslikni aytadi. Hamma shu ikki savolga: ring buffer va OS page cache'ga bog'liq.

## Asosiy g'oya

PostgreSQL sahifa uchun ikki qatlamli kesh ishlatadi:

1. **shared buffers**: PostgreSQL'ning o'z keshi, hamma backend uchun umumiy (14-dars).
2. **OS page cache**: yadroning fayl keshi. PostgreSQL fayllarni oddiy `read()` va `write()` bilan ochadi, shuning uchun har o'qilgan va yozilgan sahifa yadro keshidan ham o'tadi.

Bir sahifa ikkala joyda ham bo'lishi mumkin: bu double buffering. Natijada samarali kesh hajmi ikki keshning yig'indisidan kam. Lekin ikkinchi qatlam foydali: PostgreSQL qayta ishga tushsa shared buffers bo'shaydi, OS keshi esa saqlanadi.

**Ring buffer** (rasmiy nomi buffer access strategy): katta, bir martalik operatsiyalar uchun shared buffers'ning kichik, ajratilgan qismi. Operatsiya o'zining sahifalarini shu halqa buffer'lariga o'qiydi va ularni aylana bo'ylab qayta ishlatadi: yangi sahifa uchun eng eski halqa buffer'i ishlatiladi, oddiy clock sweep tanlamaydi. Shunda bir martalik sahifalar butun keshni "ifloslantirmaydi".

## Chuqurroq: ring turlari, o'lchamlari va chegaralari

### Uch strategiya

README va `freelist.c` uchta ring strategiyasini belgilaydi:

| Strategiya | Qachon | O'lcham |
|---|---|---|
| bulk read | katta ketma-ket skan | 256 KB + io concurrency uchun qo'shimcha (PostgreSQL 19), `GetPinLimit()` bilan cheklangan |
| bulk write | `COPY ... FROM`, `CREATE TABLE AS` | 16 MB, lekin `shared_buffers` ning 1/8 qismidan ko'p emas |
| vacuum | `VACUUM`, `ANALYZE` | `vacuum_buffer_usage_limit`, default 2MB |

Oddiy sahifa o'qish (indeks skan, kichik jadvallar, UPDATE) ring ishlatmaydi: oddiy clock sweep.

### Bulk read: threshold va o'lcham

Ketma-ket skan faqat jadval yetarlicha katta bo'lganda ring oladi. `heapam.c` dagi shart: jadvaldagi bloklar soni `NBuffers / 4` dan katta bo'lishi. 128MB `shared_buffers` da bu 4096 blok, ya'ni 32 MB; 8GB da 2 GB. Kichik jadval ring olmaydi va to'liq keshga tushadi: u qayta-qayta o'qiladi, uni keshda saqlash foydali.

README da bulk read halqasi 256 KB deb yozilgan, lekin PostgreSQL 19 kodi (`GetAccessStrategy`) ancha murakkab: boshlang'ich 256 KB ga `io_combine_limit * effective_io_concurrency` bloklar uchun joy qo'shadi (bir vaqtda uchib yurgan o'qishlar uchun), natija esa bitta backend pin qila oladigan buffer'lar sonidan (`GetPinLimit`, `NBuffers / (MaxBackends + yordamchi jarayonlar)`) oshmaydi. Laboratoriyada `effective_io_concurrency = 16` va `io_combine_limit = 128kB` (16 blok). Cheklovsiz halqa 256 KB + 16 * 16 * 8 KB = 2304 KB, ya'ni 288 buffer bo'lardi, haqiqatda esa 98 buffer chiqdi: demak halqa pin limiti bilan kesilgan. Aniq son sozlamalarga bog'liq; asosiy fikr o'zgarmaydi: halqa shared buffers'ga nisbatan juda kichik.

Ring faqat o'qiydigan skanlar uchun yaxshi. README: skan dirty qilgan va LSN'i yangilangan buffer'ni qayta ishlatishdan oldin WAL yozilishi kerak bo'lardi, shuning uchun bunday buffer halqadan chiqarilib, o'rniga oddiy clock sweep ishlatiladi. Hamma sahifani o'zgartiradigan katta UPDATE yoki DELETE'da ring amalda oddiy strategiyaga aylanadi.

Bundan tashqari, shu shart bilan sinxron skan yoqiladi (`synchronize_seqscans`): bir vaqtda jadvalni o'qiyotgan skanlar bir-biriga ulanadi, shunda I/O bo'lishiladi. Yon ta'sir: `ORDER BY` siz so'rovda katta jadval qatorlari tartibi oldindan aytib bo'lmaydigan bo'lishi mumkin, chunki skan o'rtadan boshlanib, oxiriga yetgach boshiga qaytadi.

### VACUUM va bulk write

VACUUM va ANALYZE o'z ringini `vacuum_buffer_usage_limit` (default 2MB, ruxsat etilgan 128 kB dan 16 GB gacha, `0` ringni o'chiradi, `shared_buffers` ning 1/8 qismidan oshsa shunga tushiriladi) bilan oladi; `VACUUM (BUFFER_USAGE_LIMIT '...')` buni bitta chaqiruv uchun almashtiradi. Vacuum halqasida dirty buffer chiqarib tashlanmaydi: kerak bo'lsa WAL flush qilinib, buffer qayta ishlatiladi. Bu 8.3 dan oldingi yomon xulqni (halqa 1 buffer, ortiqcha WAL flush) tuzatgan.

Bulk write (COPY IN, CTAS) 16 MB halqa ishlatadi (1/8 `shared_buffers` bilan cheklangan). Kichik halqa COPY'ning WAL flush'larida tez-tez kutishiga olib kelardi, shu sabab bu ring kattaroq.

### pg_stat_io

`pg_stat_io` har `context` bo'yicha I/O'ni sanaydi: `normal`, `bulkread`, `bulkwrite`, `vacuum`. Ring kontekstlarida `reuses`: halqadagi mavjud buffer'ning qayta ishlatilishi soni, `evictions`: halqaga qo'shish uchun shared buffers'dan buffer chiqarilishi (halqa shakllanayotganda). `reads` o'qish operatsiyalari sonini sanaydi, sahifalar sonini emas: bitta o'qish bir necha blokni birlashtirishi mumkin.

### OS page cache va I/O

PostgreSQL sahifa shared buffers'da topilmasa fayldan o'qiydi (`read` yoki `pread`). Bu o'qish yadro keshidan ham bo'lishi mumkin; shuning uchun `EXPLAIN (ANALYZE, BUFFERS)` dagi `shared read` "diskka bordik" degani emas: faqat shared buffers'da topilmadi. Farqlash uchun `track_io_timing` (I/O kutish vaqtlari; default'da o'chiq, chunki vaqt o'lchash qimmat bo'lishi mumkin) va OS vositalari kerak. Yozuv ham avval yadro keshiga tushadi; diskka chindan yetishi `fsync` bilan checkpoint paytida (75-dars) kafolatlanadi.

PostgreSQL'ni yadro keshidan chetlab o'tadigan I/O (`O_DIRECT`) `debug_io_direct` bilan sinaladi, lekin hujjatga ko'ra hozircha unumdorlikni pasaytiradi va faqat dasturchi testlari uchun.

`effective_cache_size` (default 4GB) esa kesh emas, faqat planner'ning taxmini: u indeks skan narxini baholashda "bitta so'rovga qancha kesh mavjud" deb hisoblaydi. Xotira ajratmaydi va yadro keshini zaxiralamaydi (52-dars).

## Misol: ringni o'lchaymiz

Birinchi tajriba: kichik va katta jadval. `small` 18 sahifa (shared_buffers ning to'rtdan biridan ancha kichik), `big` 4400 sahifa (4096 blokdan katta). Ikkalasini keshdan chiqarib, ketma-ket o'qiymiz va keshda nima qolganini ko'ramiz.

```pg run
create extension pg_buffercache;
create table small (id int, pad text) with (autovacuum_enabled = off);
create table big (id int, pad text) with (autovacuum_enabled = off);
insert into small select g, repeat('x', 100) from generate_series(1, 1000) g;
insert into big select g, repeat('x', 1500) from generate_series(1, 22000) g;
vacuum small;
vacuum big;
checkpoint;
select * from pg_buffercache_evict_relation('small');
select * from pg_buffercache_evict_relation('big');
select pg_stat_reset_shared('io');

select count(*) from small;
select count(*) from big;
select pg_stat_force_next_flush();

select pg_relation_size('small') / 8192 as small_pages, pg_relation_size('big') / 8192 as big_pages;
select c.relname, count(*) as cached
from pg_buffercache b join pg_class c on b.relfilenode = c.relfilenode
where c.relname in ('small', 'big') and b.relforknumber = 0 group by c.relname order by c.relname;
select reads, reuses from pg_stat_io where backend_type = 'client backend' and object = 'relation' and context = 'bulkread';
```

```text
 buffers_evicted | buffers_flushed | buffers_skipped
-----------------+-----------------+-----------------
 22              | 0               | 0
(1 row)

 buffers_evicted | buffers_flushed | buffers_skipped
-----------------+-----------------+-----------------
 4405            | 0               | 0
(1 row)

 pg_stat_reset_shared
----------------------

(1 row)

 count
-------
 1000
(1 row)

 count
-------
 22000
(1 row)

 pg_stat_force_next_flush
--------------------------

(1 row)

 small_pages | big_pages
-------------+-----------
 18          | 4400
(1 row)

 relname | cached
---------+--------
 big     | 98
 small   | 18
(2 rows)

 reads | reuses
-------+--------
 279   | 4302
(1 row)
```

`small` o'qilgach 18 sahifasining hammasi keshda: ring ishlatilmadi. `big` ning 4400 sahifasidan keshda atigi 98 tasi qoldi: ring shuncha buffer'ni qayta-qayta ishlatdi. `pg_stat_io` dagi `bulkread` kontekstida `reuses = 4302`, ya'ni 4400 - 98: birinchi 98 sahifa halqani to'ldirdi, qolgan 4302 tasi eskilarining o'rniga tushdi. `reads` (279) sahifalar sonidan ancha kam: bir o'qish operatsiyasi bir necha blokni qamraydi.

Ikkinchi tajriba: VACUUM halqasi. Bir xil jadvalni ikki xil limit bilan VACUUM qilamiz; har safar oldin keshdan chiqaramiz. `disable_page_skipping` VACUUM hamma sahifani o'qishi uchun kerak.

```pg run
create extension pg_buffercache;
create table big (id int, pad text) with (autovacuum_enabled = off);
insert into big select g, repeat('x', 1500) from generate_series(1, 22000) g;
checkpoint;

select * from pg_buffercache_evict_relation('big');
vacuum (disable_page_skipping) big;
select count(*) as cached_default from pg_buffercache where relfilenode = pg_relation_filenode('big') and relforknumber = 0;

select * from pg_buffercache_evict_relation('big');
vacuum (disable_page_skipping, buffer_usage_limit '256kB') big;
select count(*) as cached_256kb from pg_buffercache where relfilenode = pg_relation_filenode('big') and relforknumber = 0;

select * from pg_buffercache_evict_relation('big');
vacuum (disable_page_skipping, buffer_usage_limit '1MB') big;
select count(*) as cached_1mb from pg_buffercache where relfilenode = pg_relation_filenode('big') and relforknumber = 0;
```

```text
 buffers_evicted | buffers_flushed | buffers_skipped
-----------------+-----------------+-----------------
 4404            | 0               | 0
(1 row)

 cached_default
----------------
 256
(1 row)

 buffers_evicted | buffers_flushed | buffers_skipped
-----------------+-----------------+-----------------
 261             | 260             | 0
(1 row)

 cached_256kb
--------------
 32
(1 row)

 buffers_evicted | buffers_flushed | buffers_skipped
-----------------+-----------------+-----------------
 37              | 0               | 0
(1 row)

 cached_1mb
------------
 128
(1 row)
```

Default 2MB halqa 256 buffer qoldirdi, 256 kB halqa 32 ta, 1 MB halqa 128 ta (limit / 8 KB). Demak VACUUM keshga o'zi o'qigan sahifalardan faqat halqa hajmicha qoldiradi.

Uchinchi tajriba: bulk write. `CREATE TABLE AS` 16 MB halqa bilan yozadi.

```pg run
create extension pg_buffercache;
create table src (id int, pad text) with (autovacuum_enabled = off);
insert into src select g, repeat('x', 1500) from generate_series(1, 22000) g;
vacuum src;
checkpoint;

create table copy1 as select * from src;
select pg_relation_size('copy1') / 8192 as pages;
select count(*) as cached, count(*) filter (where isdirty) as dirty
from pg_buffercache where relfilenode = pg_relation_filenode('copy1') and relforknumber = 0;
```

```text
 pages
-------
 4416
(1 row)

 cached | dirty
--------+-------
 2048   | 2032
(1 row)
```

Jadval 4416 sahifa, lekin keshda 2048 tasi: 16 MB halqa (128MB buffer'ning 1/8 qismi ham 16 MB). Qolganlari halqadan chiqib ketgan. Keshda qolganlarning deyarli hammasi (2032 ta) hamon dirty: ular endigina yozilgan, checkpoint yoki background writer ularni keyin diskka tushiradi.

### Mashq: VACUUM halqasini toraytirish

Starter jadvalni keshdan chiqaradi va default ring bilan VACUUM qiladi: keshda 256 sahifa qoladi. Vazifa: halqani torayting, shunda 64 tadan oshmasin.

```pg run
create extension pg_buffercache;
create table scan_demo (id int, pad text) with (autovacuum_enabled = off);
insert into scan_demo select g, repeat('x', 1500) from generate_series(1, 22000) g;
checkpoint;
select * from pg_buffercache_evict_relation('scan_demo');

vacuum scan_demo;

select count(*) as cached
from pg_buffercache
where relfilenode = pg_relation_filenode('scan_demo') and relforknumber = 0;
```

```pg test
select 'keshda 1 dan 64 gacha buffer qolgan' as test,
       (select count(*) from pg_buffercache
        where relfilenode = pg_relation_filenode('scan_demo') and relforknumber = 0) between 1 and 64 as ok;
select 'jadvalda 22000 qator' as test,
       (select count(*) from scan_demo) = 22000 as ok;
select 'sahifalar soni o''zgarmagan (4400)' as test,
       pg_relation_size('scan_demo') / 8192 = 4400 as ok;
```

## Qachon qo'llamaslik kerak

- Ring'ni "o'chirib qo'yish" uchun urinmang. `vacuum_buffer_usage_limit = 0` VACUUM'ga istalgancha shared buffers ishlatishga ruxsat beradi va u keshni issiq sahifalardan tozalab yuborishi mumkin. Bu faqat bazani maintenance oynasida tezroq tozalash kerak bo'lganda va OLTP yuki bo'lmaganda oqlanadi.
- Katta halqa foydasini ham kutmang: VACUUM kattaroq ringda tezlashadi, lekin ko'proq sahifani siqib chiqaradi (hujjat shuni aytadi). Default 2MB ko'p hollarda yetarli.
- `shared_buffers` ni RAM'ning yarmidan ortiqqa ko'tarmang. Hujjat 25% dan boshlashni, 40% dan ortig'i kamdan-kam yaxshiroq ishlashini aytadi: OS keshi, backend'larning `work_mem` xotirasi va yadroning o'zi ham joy talab qiladi, ikki karra keshlash esa effektiv kesh hajmini kamaytiradi.
- `shared read` ni "disk sekin" deb o'qimang. U OS keshidan ham bo'lishi mumkin. Disk muammosini tasdiqlash uchun `track_io_timing` yoki OS vositalari kerak.
- `effective_cache_size` ni xotira sozlamasi deb o'ylamang. U faqat planner uchun: uni oshirish xotira bermaydi, faqat indeks skanlarni arzonroq ko'rsatadi. Haqiqatdan kichik keshda uni juda katta qo'ysangiz, planner sekin indeks skanlarni tanlaydi.
- Ring bilan "katta jadvalni keshda ushlab turish"ni umid qilmang. Agar jadval aynan tez-tez o'qilishi kerak bo'lsa (masalan, katta lug'at), uni kichraytirish, indeks yoki bo'lish (88-dars) kerak, chunki ketma-ket skan uni baribir keshga to'ldirmaydi.

## Production'da

- `pg_stat_io` ni kuzating: `bulkread` va `vacuum` kontekstlarida `reuses` ko'p bo'lsa, bu normal (ring ishlayapti). `normal` kontekstida `evictions` va backend'larning `writes` ko'p bo'lsa, keshni sahifalar bilan to'ldirish tezligi yuqori.
- Qiyoslash: shared buffers hit nisbati va OS keshi. Kam hit, lekin tez javob, OS keshi ishlayotganini bildiradi. Server xotirasini ko'rganda OS'ning "cached" qismini PostgreSQL ma'lumoti deb hisoblang, bo'sh xotira deb emas.
- `shared_buffers` ni 25% dan boshlang, so'ng o'lchang (92-dars). Katta qiymatda `max_wal_size` va checkpoint sozlamalarini ham ko'rib chiqing (75-dars).
- Maintenance oynasida kattaroq `vacuum_buffer_usage_limit` yoki `VACUUM (BUFFER_USAGE_LIMIT '...')` ni tekshirib ko'ring; kunduzi default qiymat yaxshiroq.
- Ketma-ket skanlar tartibi: `synchronize_seqscans` yoqilgan bo'lsa, `ORDER BY` siz natija tartibiga tayanmang. Test'da natija bir xil tartibda chiqsa ham, bu kafolat emas.
- PostgreSQL qayta ishga tushgandan keyin shared buffers bo'sh, OS keshi esa saqlanadi: shuning uchun birinchi so'rovlar "sovuq, lekin juda sekin emas" bo'ladi. Mashinaning o'zi qayta yuklansa, ikkalasi ham sovuq.

## Xulosa

- PostgreSQL'da ikki qatlamli kesh: shared buffers va OS page cache. Bir sahifa ikkalasida bo'lishi mumkin (double buffering), shuning uchun `shared_buffers` ni RAM'ning ko'p qismiga oshirish foyda bermaydi (hujjat: 25% dan boshlang, 40% dan oshirmang).
- Ring buffer (buffer access strategy) katta bir martalik operatsiyalar keshni to'ldirib yubormasligi uchun: katta ketma-ket skan (jadval shared_buffers ning 1/4 idan katta), VACUUM (`vacuum_buffer_usage_limit`, default 2MB) va ommaviy yozuv (16 MB, 1/8 gacha).
- PostgreSQL 19 da bulk read halqasi 256 KB dan katta bo'lishi mumkin (io concurrency uchun qo'shiladi, pin limiti bilan cheklangan); laboratoriyada 98 buffer. Kichik jadval ring olmaydi va to'liq keshlanadi.
- Skan sahifani dirty qilsa, halqa ishlamaydi: katta UPDATE/DELETE amalda oddiy strategiyaga o'tadi. `pg_stat_io` dagi `reuses` ring ishini ko'rsatadi.
- `shared read` OS keshidan ham bo'lishi mumkin; `effective_cache_size` faqat planner uchun taxmin. Keyingi dars: jismoniy tartib, correlation, CLUSTER va tablespace.
