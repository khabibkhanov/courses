---
n: 30
slug: vacuum-ichida
title: "VACUUM ichida: heap scan, index vacuum, heap vacuum, truncate"
summary: "VACUUM'ning ichki bosqichlari: heap'ni skanerlash (pruning, freezing, dead item'larni TID store'ga yig'ish), indekslarni tozalash, heap'da line pointer'larni bo'shatish, cleanup, truncate. Nega line pointer'ni indeks tozalanmaguncha bo'shatib bo'lmaydi, maintenance_work_mem to'lganda nima bo'ladi (bir necha index scan), index bypass optimizatsiyasi (sahifalarning 2% chegarasi), INDEX_CLEANUP, TRUNCATE va uning qulfi, pg_stat_progress_vacuum fazalari. Laboratoriyada LP_DEAD, LP_UNUSED, bypass va truncate pageinspect orqali."
duration: 50
sources:
  - id: pg-vacuum
    note: "Maintenance bo'limi va VACUUM buyrug'i sahifasi: plain VACUUM bloklamasligi, INDEX_CLEANUP, TRUNCATE, PARALLEL, SKIP_LOCKED, DISABLE_PAGE_SKIPPING parametrlari; vacuum_truncate sozlamasi ACCESS EXCLUSIVE qulf talab qilishi"
  - id: pg-monitoring
    note: "Monitoring bo'limi 'VACUUM Progress Reporting': pg_stat_progress_vacuum ustunlari (heap_blks_scanned, index_vacuum_count, dead_tuple_bytes, mode, started_by) va fazalar jadvali (scanning heap, vacuuming indexes, vacuuming heap, cleaning up indexes, truncating heap, performing final cleanup)"
  - id: suzuki
    note: "Kitobning VACUUM bobi uch o'tishli tozalash g'oyasi uchun fon sifatida; hozirgi tuzilma (TID store, bypass, truncate heuristikasi) PostgreSQL 19 vacuumlazy.c bilan tekshirilgan"
quiz:
  - q: "VACUUM dead tuple'ning line pointer'ini darhol LP_UNUSED qilmaydi, avval LP_DEAD qoldiradi, indekslarni tozalaydi, keyin LP_UNUSED qiladi. Sababi nima?"
    options:
      - "Indekslarni tozalash heap'ga qaraganda ancha arzon, shuning uchun u birinchi bajariladi"
      - "LP_DEAD uya indeks yozuvining o'rnini bosadi, shuning uchun unga alohida o'tish kerak"
      - "Indeks yozuvlari hali shu uyaga ishora qiladi: erta band qilinsa, begona qatorni ko'rsatadi"
      - "Operatsion tizim sahifadagi uyani bo'shatishni faqat ikkinchi o'tishda qabul qiladi"
    answer: 2
    explain: "Indeks yozuvi (TID) heap sahifasi va line pointer raqamini saqlaydi. Heap'dagi uya bo'shatilib yangi tuple bilan to'ldirilsa, eski indeks yozuvi noto'g'ri qatorni ko'rsatadi. Shuning uchun tartib: heap'da LP_DEAD, indekslardan yozuvlarni olib tashlash, so'ng LP_UNUSED."
  - q: "Jadvalda 2500 ta qator o'chirildi va VACUUM (INDEX_CLEANUP OFF) ishladi. Heap sahifalarida nima qoladi?"
    options:
      - "Tuple ma'lumotlari tozalangan, line pointer'lar esa LP_DEAD bo'lib turibdi"
      - "Hech narsa o'zgarmaydi: `INDEX_CLEANUP OFF` butun VACUUM ishini o'chirib qo'yadi"
      - "Line pointer'lar LP_UNUSED bo'ladi, indekslardagi yozuvlar esa osilib qoladi"
      - "Dead tuple'lar to'liq saqlanadi, chunki pruning indeks tozalanishidan keyin ishlaydi"
    answer: 0
    explain: "Heap skani (pruning) ishlaydi: tuple ma'lumoti joyi bo'shaydi, lekin line pointer LP_DEAD bo'lib qoladi, chunki indeks vacuum va heap vacuum o'tkazib yuborilgan. Laboratoriyada aynan shu: LP_DEAD soni 2500. Keyingi oddiy VACUUM ularni LP_UNUSED qiladi."
  - q: "5000 qatorli jadvalda bitta qator o'chirildi va VACUUM ishladi. Keyin pageinspect LP_DEAD uyani ko'rsatdi va u LP_UNUSED bo'lmadi. Nega?"
    options:
      - "VACUUM index bosqichida xatoga uchrab, heap'ni ikkinchi marta o'qishga ulgurmagan"
      - "Pruning har sahifada kamida bitta LP_DEAD uyani keyingi versiya uchun zaxira qoldiradi"
      - "DELETE qilgan tranzaksiya hali commit bo'lmagan, shuning uchun uya bo'shatilmaydi"
      - "Index bypass: LP_DEAD'li sahifalar 2% dan kam, index va heap vacuum o'tkazib yuborildi"
    answer: 3
    explain: "Dead item'lar juda kam bo'lsa VACUUM ularni nol deb hisoblaydi: indeks vacuum va heap vacuum o'tkazib yuboriladi, faqat indeks cleanup bajariladi. Shartlar: LP_DEAD bor sahifalar soni jadval sahifalari sonining 2% idan kam va TID store 32 MB dan oshmagan. LP_DEAD keyingi, kattaroq vacuum'da tozalanadi."
  - q: "pg_stat_progress_vacuum'da index_vacuum_count = 7 va 'vacuuming indexes' bilan 'scanning heap' navbatma-navbat almashmoqda. Bu nimani bildiradi va nimani o'zgartirish kerak?"
    options:
      - "Jadvalda 7 ta indeks bor va ular navbat bilan tozalanmoqda: keraksizlarini o'chirish kerak"
      - "Dead TID xotirasi qayta-qayta to'lyapti: maintenance yoki autovacuum work_mem'ni oshiring"
      - "VACUUM xato tufayli 7 marta boshidan ishga tushgan: logni tekshirib, xatoni tuzatish kerak"
      - "Parallel vacuum 7 ta worker bilan ishlayapti: max_parallel_maintenance_workers'ni kamaytiring"
    answer: 1
    explain: "index_vacuum_count tugallangan indeks tozalash davralari soni. Dead TID'lar xotiraga sig'masa, VACUUM heap skanini to'xtatib barcha indekslarni to'liq skanerlaydi, heap'da uyalarni bo'shatadi va skanni davom ettiradi. Har davra butun indekslarni o'qishni anglatadi, shuning uchun ko'p davra qimmat. Chora: xotirani oshirish va vacuum'ni tez-tez ishlatish."
  - q: "Quyidagi fazalardan qaysi biri qisqa muddatga bo'lsa ham jadvaldagi oddiy SELECT'larni ham bloklashi mumkin?"
    options:
      - "scanning heap: sahifalarni o'qiyotib ularga SELECT kirishini yopadi"
      - "vacuuming indexes: indeks tozalanayotganda o'qishni to'xtatib turadi"
      - "truncating heap: bo'sh oxirini kesish uchun ACCESS EXCLUSIVE qulf oladi"
      - "performing final cleanup: statistikani yozishda jadvalni qulflaydi"
    answer: 2
    explain: "Plain VACUUM SHARE UPDATE EXCLUSIVE qulf bilan ishlaydi va SELECT, INSERT, UPDATE, DELETE'ni to'smaydi. Faqat truncate fazasi fayl oxirini kesish uchun qisqa vaqt ACCESS EXCLUSIVE qulf oladi. Qulfni darhol olib bo'lmasa, VACUUM kutib turmaydi va ma'lum urinishlardan keyin kesishdan voz kechadi."
  - q: "Non-aggressive VACUUM katta jadvalning 90% sahifalarini ko'rmay o'tib ketdi. Nega bu xavfsiz?"
    options:
      - "Ular visibility map'da all-visible: bu sahifalarda tozalanadigan dead tuple yo'q"
      - "VACUUM bir ishga tushganda jadval sahifalarining dastlabki 10% qismini ko'radi"
      - "Qolgan sahifalarni autovacuum_naptime o'tgach boshqa worker albatta ko'rib chiqadi"
      - "Bu xavfsiz emas: to'g'ri natija uchun DISABLE_PAGE_SKIPPING yoqilishi shart"
    answer: 0
    explain: "All-visible bit sahifadagi hamma tuple hamma uchun ko'rinishini bildiradi: dead tuple yo'q. Non-aggressive VACUUM bunday sahifalarni (hech bo'lmaganda 32 ta ketma-ket bo'lsa) o'tkazib yuboradi. Aggressive VACUUM ham all-frozen bo'lmaganlarini ko'radi (32-dars). DISABLE_PAGE_SKIPPING faqat visibility map shubhali bo'lganda ishlatiladi."
task:
  title: "Dead item'larni tozalang, lekin faylni kesmang"
  prompt: |
    `queue_jobs` jadvalidan qatorlarning yarmi (juft `id`) va butun dum qismi (`id > 3000`) o'chirilgan. Starter jadvalni yaratadi va `queue_pages` jadvaliga o'chirishdan keyingi sahifalar sonini yozadi.

    Vazifa: bitta `VACUUM` buyrug'ini shunday yozingki, (1) jadvalda `LP_DEAD` qoldig'i qolmasin (indekslar ham, heap ham tozalansin), (2) fayl **kesilmasin**: sahifalar soni `queue_pages` dagiga teng bo'lsin (kesish `ACCESS EXCLUSIVE` qulf talab qiladi, biz buni istamaymiz). `INDEX_CLEANUP OFF` ishlatmang.
  lang: sql
  starter: |
    create extension pageinspect;

    create table queue_jobs (id int primary key, payload text);
    insert into queue_jobs select g, repeat('x', 500) from generate_series(1, 5000) g;
    delete from queue_jobs where id % 2 = 0 or id > 3000;
    create table queue_pages as
      select (pg_relation_size('queue_jobs') / 8192)::int as pages;

    -- Bu yerga VACUUM buyrug'ini yozing

    select pg_relation_size('queue_jobs') / 8192 as pages_now;
  solution: |
    create extension pageinspect;

    create table queue_jobs (id int primary key, payload text);
    insert into queue_jobs select g, repeat('x', 500) from generate_series(1, 5000) g;
    delete from queue_jobs where id % 2 = 0 or id > 3000;
    create table queue_pages as
      select (pg_relation_size('queue_jobs') / 8192)::int as pages;

    vacuum (truncate off) queue_jobs;

    select pg_relation_size('queue_jobs') / 8192 as pages_now;
  solutionNotes: |
    - Plain `VACUUM` bu jadvalda oxirgi bo'sh sahifalarni kesib tashlardi (`id > 3000` qismi), chunki bo'sh sahifalar soni jadvalning 1/16 qismidan ko'p. Kesish `ACCESS EXCLUSIVE` qulf talab qiladi, shuning uchun sahifalar soni kamayib, test yiqilardi.
    - `TRUNCATE false` (`vacuum (truncate off) queue_jobs`) faqat kesish fazasini o'chiradi. Heap skani, indekslarni tozalash va heap'da uyalarni bo'shatish odatdagidek ishlaydi, `LP_DEAD` qoldiqlari `LP_UNUSED` bo'ladi.
    - `INDEX_CLEANUP OFF` bu yerda noto'g'ri: indekslar tozalanmaydi, shuning uchun heap'da `LP_DEAD` uyalar qoladi.
    - Bypass optimizatsiyasi ishlamaydi: `LP_DEAD` bor sahifalar jadval sahifalarining 2% idan ancha ko'p, shuning uchun indekslar va heap albatta tozalanadi.
  checklist:
    - "Jadvalda LP_DEAD line pointer qolmagan"
    - "Sahifalar soni queue_pages dagiga teng: fayl kesilmagan"
    - "LP_UNUSED uyalar paydo bo'lgan: heap vacuum ishlagan"
    - "INDEX_CLEANUP OFF ishlatilmagan, relallvisible noldan katta"
---

## Muammo

Siz 400 GB li `events` jadvalidan eski ma'lumotning 70% ini o'chirdingiz va `VACUUM events` ishga tushirdingiz. Jadvalda oltita indeks bor. Qirq daqiqadan keyin `pg_stat_progress_vacuum` hali ham `vacuuming indexes`, keyin yana `scanning heap`, keyin yana `vacuuming indexes` deb o'zgarib turibdi va `index_vacuum_count` 7 ga yetdi. Oxirida jadval fayli kichraymadi. Boshqa safar esa kichkina jadvalda bitta qator o'chirildi va VACUUM bir lahzada tugadi, lekin pageinspect'da o'sha qatorning line pointer'i hamon "o'lik".

Bu uch holatni bitta narsa izohlaydi: VACUUM bitta o'tish emas, bir necha bosqichdan iborat jarayon, har bosqich o'z qoidasi va narxiga ega. Bosqichlarni bilmasdan `maintenance_work_mem`, `INDEX_CLEANUP`, `vacuum_truncate` va `pg_stat_progress_vacuum` qatorlarini o'qib bo'lmaydi.

## Asosiy g'oya

### Uch bosqich

Manba kodidagi izohga ko'ra heap jadvali uch asosiy bosqichda tozalanadi:

1. **Heap skani (phase I).** VACUUM jadval sahifalarini boshidan oxirigacha o'qiydi. Har sahifada pruning qiladi (o'lik tuple ma'lumotini olib tashlaydi, 34-dars), kerak bo'lsa tuple'larni freeze qiladi (32-dars) va o'lgan tuple'larning TID'larini (sahifa va uya raqami) xotiradagi TID store'ga yig'adi. Bu paytda line pointer'lar hali `LP_DEAD`.
2. **Index vacuum (phase II).** TID store'dagi TID'larga ishora qiluvchi yozuvlar har bir indeksdan o'chiriladi. Indeks access method'i uchun bu `ambulkdelete` chaqiruvi: u indeksni butunligicha skanerlaydi.
3. **Heap vacuum (phase III).** VACUUM TID store'dagi sahifalarga qaytadi va `LP_DEAD` uyalarni `LP_UNUSED` qiladi. Endi bu uyalar yangi tuple'lar uchun bo'sh.

```mermaid
flowchart TD
    A["Phase I: heap skani<br/>pruning, freeze, dead TID'larni yig'ish"] --> B{"TID store to'ldimi<br/>yoki skan tugadimi?"}
    B -- "to'ldi" --> C["Phase II: indekslarni tozalash"]
    C --> D["Phase III: LP_DEAD -> LP_UNUSED"]
    D --> A
    B -- "skan tugadi" --> C2["Phase II va III<br/>(oxirgi davra)"]
    C2 --> E["Index cleanup<br/>FSM, statistika"]
    E --> F["Truncate:<br/>oxiridagi bo'sh sahifalar"]
```

Nega uch o'tish va bitta emas? Indeks yozuvi heap tuple'ning TID'ini (sahifa raqami va line pointer raqami) saqlaydi. Agar VACUUM heap'da uyani darhol bo'shatsa va unga yangi qator yozilsa, eski indeks yozuvi begona qatorga ishora qiladi. Shuning uchun tartib qat'iy: avval heap'da uya `LP_DEAD` (tuple ma'lumoti ketadi, uya turadi), keyin indekslardan yozuvlar ketadi, shundan keyingina uya `LP_UNUSED` bo'ladi. Shu logika HOT pruning'dan farqini ham izohlaydi: HOT zanjiridagi oraliq tuple'ga indeks ishora qilmaydi, shuning uchun uni darhol bo'shatish mumkin (34-dars).

### Xotira va davralar

Dead TID'lar xotirada saqlanadi, chegara `maintenance_work_mem` (autovacuum uchun `autovacuum_work_mem`, agar belgilangan bo'lsa). Xotira to'lsa, VACUUM heap skanini to'xtatadi, shu paytgacha yig'ilgan TID'lar bilan phase II va III ni bajaradi, xotirani tozalaydi va skanni davom ettiradi. Har bunday davra **barcha indekslarni to'liq o'qish** degani. Jadvalda dead tuple ko'p va xotira kichik bo'lsa, davralar soni ortadi va VACUUM keskin sekinlashadi. `pg_stat_progress_vacuum.index_vacuum_count` va autovacuum logidagi `index scans: N` shuni ko'rsatadi. Odatda VACUUM birinchi skan tugaguniga qadar xotiradan chiqmaydi va bitta davra yetadi.

### Heap skani qanday sahifalarni o'qiydi

Skan visibility map'dan foydalanib sahifalarni o'tkazib yuboradi (12-dars). All-visible sahifada tozalanadigan narsa yo'q, all-frozen sahifada freeze qilinadigan narsa ham yo'q. Oddiy (non-aggressive) VACUUM all-visible sahifalarni o'tkazib yuboradi, aggressive VACUUM esa hali all-frozen bo'lmagan hamma sahifani ko'rishi shart (32-dars). Ketma-ket o'qish OS o'qib-olish (readahead) uchun foydali bo'lgani sababli, VACUUM faqat kamida 32 ta ketma-ket o'tkazib yuboriladigan sahifa bo'lgandagina ularni o'tkazadi. Sahifani o'qigach pruning va freeze uchun buffer'ga tozalash qulfi (cleanup lock) kerak. Qulfni darhol olib bo'lmasa, VACUUM sahifada faqat o'qish bilan cheklanadigan yengil yo'lga (`lazy_scan_noprune`) o'tadi: dead tuple keyingi vacuum'ga qoladi. Agar sahifada relfrozenxid'ni oldinga surish uchun freeze qilinishi shart bo'lgan xid bo'lsa (aggressive VACUUM'da shunday), VACUUM qulfni kutadi.

## Chuqurroq: bypass, INDEX_CLEANUP va truncate

### Index bypass

Hamma VACUUM ham indekslarni skanerlamaydi. Agar heap skani juda kam dead item topsa, indekslarni to'liq o'qish xarajati foydadan katta bo'ladi. VACUUM bu holda phase II va III ni o'tkazib yuboradi (faqat index cleanup bajariladi). Shartlar (kodda): `LP_DEAD` bor sahifalar soni jadval sahifalari sonining 2% idan kam, va TID store 32 MB dan oshmagan. Taqqoslash kasr qiymat bilan qilinadi: 334 sahifali jadval uchun chegara 6,68, ya'ni `LP_DEAD` bor sahifalar 6 tagacha bo'lsa bypass ishlaydi; 87 sahifali jadvalda chegara 1,74, ya'ni bitta sahifagacha. Natija: bypass qilingan VACUUM'dan keyin `LP_DEAD` uyalar qoladi va kelgusi kattaroq vacuum'da tozalanadi.

`INDEX_CLEANUP` parametri bu qarorni boshqaradi: `AUTO` (default) bypass'ga ruxsat beradi, `ON` uni o'chiradi (indekslar har doim tozalanadi), `OFF` indeks vacuum va heap vacuum'ni butunlay o'tkazib yuboradi. Hujjat `OFF` ni wraparound xavfida VACUUM'ni imkon qadar tez tugatish uchun ko'rsatadi, lekin bunday holatda ham failsafe ishlashini aytadi (32-dars). `OFF` bilan muntazam ishlash noto'g'ri: indekslar dead yozuvlar bilan to'lib boradi, heap'da `LP_DEAD` uyalar to'planadi.

### Cleanup va yakuniy qadamlar

Hamma dead item'lar tozalangach VACUUM indekslar uchun `amvacuumcleanup` chaqiradi: indeks sahifalari statistikasi va qayta ishlatiladigan sahifalar yangilanadi. Oxirida FSM yangilanadi (katta jadvalda oraliq davralar orasida ham), `pg_class` dagi `relpages`, `reltuples`, `relallvisible` yoziladi va statistika tizimiga hisobot beriladi. Uzoq oraliqda ishlagan VACUUM bu fazani `performing final cleanup` deb ko'rsatadi. Bir necha jadvalni ketma-ket vacuum qilganda har buyruq bazadagi eng eski xid ma'lumotini yangilashga vaqt sarflaydi: `SKIP_DATABASE_STATS` va `ONLY_DATABASE_STATS` opsiyalari buni boshqaradi.

### Truncate

Index cleanup'dan keyin VACUUM jadval fayli oxirida bo'sh sahifalar bo'lsa, ularni operatsion tizimga qaytaradi. Urinish faqat bo'shatiladigan sahifalar 1000 tadan kam bo'lmasa yoki jadval sahifalarining 1/16 qismidan kam bo'lmasa qilinadi. Kesish `ACCESS EXCLUSIVE` qulf talab qiladi, VACUUM esa uni kutib turmaydi: har 50 millisekundda urinadi, jami 5 sekunddan keyin voz kechadi, va kesish paytida qulf kutayotgan boshqa sessiya paydo bo'lsa to'xtaydi. Qulf olingach VACUUM oxiridan boshlab sahifalar haqiqatan bo'shligini qayta tekshiradi (boshqa tranzaksiya yozgan bo'lishi mumkin) va faqat shundan keyin faylni kesadi.

Qulf muammo bo'lsa, `VACUUM (TRUNCATE false)`, `vacuum_truncate = off` sozlamasi yoki jadvalning `vacuum_truncate` storage parametri shu bosqichni o'chiradi. Narxi: bo'sh sahifalar fayl ichida qoladi va qayta ishlatiladi, lekin diskka qaytmaydi.

### Parallel va bloklamaslik

Plain VACUUM `SHARE UPDATE EXCLUSIVE` qulfi bilan ishlaydi: `SELECT`, `INSERT`, `UPDATE`, `DELETE` davom etadi, lekin `ALTER TABLE` kabi sxema o'zgarishlari va shu jadvaldagi boshqa VACUUM yoki ANALYZE kutadi. Index vacuum va cleanup fazalarini parallel bajarish mumkin: `PARALLEL N` opsiyasi, `max_parallel_maintenance_workers` bilan cheklangan. Har indeksga bitta worker, indeks `min_parallel_index_scan_size` dan katta bo'lishi kerak va kamida ikkita indeks bo'lsa ishlaydi. Heap skani parallel emas.

## Misol: bosqichlarni pageinspect bilan ko'rish

Barcha misollar `jobs` jadvalida: qator uzunligi 500 belgi, shuning uchun 5000 qator 334 sahifaga sig'adi. Birinchi ikki blokda jadvalning ikki indeksi bor (birlamchi kalit va `state`). `jobs_lp` view'si hamma sahifadagi line pointer holatlarini sanaydi: `normal` (1), `redirect` (2), `dead` (3), `unused` (0).

```pg run
create extension pageinspect;
create table jobs (id int primary key, payload text, state text);
create index jobs_state_idx on jobs (state);
insert into jobs select g, repeat('x', 500), 'new' from generate_series(1, 5000) g;
create view jobs_lp as
select count(*) filter (where i.lp_flags = 1) as normal,
       count(*) filter (where i.lp_flags = 2) as redirect,
       count(*) filter (where i.lp_flags = 3) as dead,
       count(*) filter (where i.lp_flags = 0) as unused,
       (pg_relation_size('jobs') / 8192)::int as pages
from generate_series(0, (pg_relation_size('jobs') / 8192)::int - 1) p,
     lateral heap_page_items(get_raw_page('jobs', p)) i;

select * from jobs_lp;

delete from jobs where id % 2 = 0;
vacuum (index_cleanup off) jobs;
select * from jobs_lp;

vacuum jobs;
select * from jobs_lp;
```

```text
 normal | redirect | dead | unused | pages
--------+----------+------+--------+-------
 5000   | 0        | 0    | 0      | 334
(1 row)

 normal | redirect | dead | unused | pages
--------+----------+------+--------+-------
 2500   | 0        | 2500 | 0      | 334
(1 row)

 normal | redirect | dead | unused | pages
--------+----------+------+--------+-------
 2500   | 0        | 0    | 2333   | 334
(1 row)
```

Birinchi natija: 5000 ta oddiy uya, 334 sahifa. Juft `id` lar o'chirilgach `VACUUM (INDEX_CLEANUP OFF)` faqat phase I ni bajardi: tuple'lar pruning qilindi, ma'lumot joyi bo'shadi, lekin 2500 ta line pointer `dead` (3) bo'lib qoldi (`normal` ham 2500). Indeks yozuvlari hali ularni ko'rsatib turibdi, shuning uchun bu uyalarga yangi tuple yozib bo'lmaydi. Oddiy `VACUUM` esa phase II va III ni bajardi: `dead` 0 ga tushdi, ularning o'rniga `unused` uyalar paydo bo'ldi. `unused` 2333, 2500 emas: sahifa oxiridagi bo'sh uyalar line pointer massividan kesib tashlanadi, shuning uchun `heap_page_items` ularni sanamaydi.

Endi bypass. Yangi jadvalda bitta qator o'chiramiz, keyin esa yigirma xil sahifaga tarqalgan yigirma qatorni (har 250-qator).

```pg run
create extension pageinspect;
create table jobs (id int primary key, payload text, state text);
create index jobs_state_idx on jobs (state);
insert into jobs select g, repeat('x', 500), 'new' from generate_series(1, 5000) g;
create view jobs_lp as
select count(*) filter (where i.lp_flags = 1) as normal,
       count(*) filter (where i.lp_flags = 3) as dead,
       count(*) filter (where i.lp_flags = 0) as unused,
       (pg_relation_size('jobs') / 8192)::int as pages
from generate_series(0, (pg_relation_size('jobs') / 8192)::int - 1) p,
     lateral heap_page_items(get_raw_page('jobs', p)) i;

delete from jobs where id = 1;
vacuum jobs;
select * from jobs_lp;

delete from jobs where id % 250 = 0;
vacuum jobs;
select * from jobs_lp;
```

```text
 normal | dead | unused | pages
--------+------+--------+-------
 4999   | 1    | 0      | 334
(1 row)

 normal | dead | unused | pages
--------+------+--------+-------
 4979   | 0    | 14     | 334
(1 row)
```

Bitta o'chirilgan qatordan keyin VACUUM tugadi, lekin `dead = 1`: 334 sahifaning 2% i 6,68, bitta sahifa esa undan kam, shuning uchun indekslar va heap vacuum o'tkazib yuborildi. Yigirma qator yigirma xil sahifada: endi `LP_DEAD` bor sahifalar 6 dan ko'p, bypass ishlamadi, indekslar skanerlandi va oldingi `LP_DEAD` ham yangilari bilan birga bo'shatildi (`dead = 0`, `normal` = 5000 - 21 = 4979). `unused` 21 emas, 14: oxiridagi bo'sh uyalar yana massivdan kesilgan. Bypass mantiqiy: bitta uya uchun barcha indekslarni to'liq o'qish nomaqbul.

Endi truncate. Jadvalning dumini o'chiramiz va avval kesishni o'chirib, keyin yoqib VACUUM qilamiz.

```pg run
create extension pageinspect;
create table jobs (id int primary key, payload text, state text);
insert into jobs select g, repeat('x', 500), 'new' from generate_series(1, 5000) g;

delete from jobs where id > 1000;
vacuum (truncate off) jobs;
select pg_relation_size('jobs') / 8192 as pages_truncate_off,
       (select count(*) from jobs) as live_rows;

vacuum jobs;
select pg_relation_size('jobs') / 8192 as pages_truncate_on;
select relpages, reltuples::int, relallvisible from pg_class where relname = 'jobs';
```

```text
 pages_truncate_off | live_rows
--------------------+-----------
 334                | 1000
(1 row)

 pages_truncate_on
-------------------
 67
(1 row)

 relpages | reltuples | relallvisible
----------+-----------+---------------
 67       | 1000      | 67
(1 row)
```

`TRUNCATE false` bilan fayl 334 sahifada qoldi, bo'sh joy fayl ichida turibdi. Oddiy VACUUM esa oxiridagi bo'sh sahifalarni kesdi: fayl 67 sahifaga tushdi (1000 ta tirik qator uchun). Shu yagona holat plain VACUUM'ning joyni operatsion tizimga qaytarishi. `pg_class` qatorida `relpages` kesilgan hajmni, `reltuples` tirik qatorlar sonini, `relallvisible` esa all-visible sahifalar sonini ko'rsatadi: VACUUM ularni oxirgi qadamda yozadi.

VACUUM'ning o'z hisobotini `VERBOSE` bilan ko'rish mumkin. Chiqishdagi tezlik va vaqt qatorlari (`avg write rate`, `elapsed`) har ishga tushirishda o'zgaradi, shuning uchun bu blokdan keyin natija ko'rsatilmaydi: o'zingiz ishga tushirib ko'ring.

```pg run
create table jobs (id int primary key, payload text, state text);
create index jobs_state_idx on jobs (state);
insert into jobs select g, repeat('x', 500), 'new' from generate_series(1, 5000) g;
delete from jobs where id % 2 = 0;
vacuum (verbose, process_toast false) jobs;
```

Chiqishda quyidagi qatorlarga e'tibor bering: `index scans: 1` (bitta davra), `tuples: 2500 removed, 2500 remain, 0 are dead but not yet removable` (nechtasi o'chirildi, nechtasi qoldi, gorizont tufayli nechtasi o'chirilmadi), `removable cutoff` (OldestXmin gorizonti), `index scan needed: ... pages from table ... had ... dead item identifiers removed`, har indeks uchun `index "...": pages: ... in total` va `memory usage: dead item storage ...` (TID store va uning chegarasi). Real serverda uzoq ishlagan VACUUM'dan bunday hisobotni `log_autovacuum_min_duration` autovacuum logiga yozadi.

### Mashq: faylni kesmasdan tozalash

Starter jadvalni to'ldiradi, yarmini va dumini o'chiradi, sahifalar sonini eslab qoladi. Sizning vazifangiz bitta `VACUUM` buyrug'i: `LP_DEAD` qolmasin, lekin fayl kesilmasin.

```pg run
create extension pageinspect;

create table queue_jobs (id int primary key, payload text);
insert into queue_jobs select g, repeat('x', 500) from generate_series(1, 5000) g;
delete from queue_jobs where id % 2 = 0 or id > 3000;
create table queue_pages as
  select (pg_relation_size('queue_jobs') / 8192)::int as pages;

-- Bu yerga VACUUM buyrug'ini yozing

select pg_relation_size('queue_jobs') / 8192 as pages_now;
```

```pg test
select 'tirik qatorlar soni 1500' as test,
       (select count(*) from queue_jobs) = 1500 as ok;
select 'LP_DEAD qoldig''i yo''q' as test,
       (select count(*)
        from generate_series(0, (pg_relation_size('queue_jobs') / 8192)::int - 1) p,
             lateral heap_page_items(get_raw_page('queue_jobs', p)) i
        where i.lp_flags = 3) = 0 as ok;
select 'fayl kesilmagan: sahifalar soni o''zgarmagan' as test,
       (pg_relation_size('queue_jobs') / 8192)::int = (select pages from queue_pages) as ok;
select 'LP_UNUSED uyalar bor: heap vacuum bajarilgan' as test,
       (select count(*)
        from generate_series(0, (pg_relation_size('queue_jobs') / 8192)::int - 1) p,
             lateral heap_page_items(get_raw_page('queue_jobs', p)) i
        where i.lp_flags = 0) > 0 as ok;
select 'visibility map to''ldirilgan (relallvisible > 0)' as test,
       (select relallvisible from pg_class where relname = 'queue_jobs') > 0 as ok;
```

## Qachon qo'llamaslik kerak

- `INDEX_CLEANUP OFF` ni muntazam ishlatmang. U faqat wraparound yaqinlashganda vacuum'ni tezlashtirish uchun mo'ljallangan favqulodda vosita. Indekslar dead yozuvlar bilan to'lib boradi va heap'da `LP_DEAD` uyalar to'planadi; ular keyingi to'liq vacuum'gacha qaytmaydi.
- `TRUNCATE false` ni "har ehtimolga qarshi" qo'ymang. Qulf haqiqiy muammo bo'lgandagina (masalan, qisqa so'rovli jadvalda truncate'ning ACCESS EXCLUSIVE qulfi kutish yaratsa) foydali. Aks holda bo'sh sahifalar diskda qolaveradi.
- `DISABLE_PAGE_SKIPPING` visibility map ishonchsiz bo'lgandagina kerak: hujjat uni faqat korrupsiya shubhasi uchun tavsiya qiladi. Rutinda u VACUUM'ni butun jadval bo'yicha o'qishga majbur qiladi.
- `maintenance_work_mem` ni cheksiz oshirmang. Autovacuum worker'lar har biri shuncha xotira olishi mumkin; bir nechta worker bo'lsa `autovacuum_work_mem` bilan alohida belgilang (35-dars).
- `VACUUM` tranzaksiya blokida ishlamaydi va uzoq tranzaksiya tufayli ochilmagan gorizontni siljita olmaydi: bosqichlarni tuzatish emas, gorizontni tuzatish kerak (28-dars).
- Parallel vacuum yordam beradigan hol: ko'p va katta indeks. Bitta indeksli jadvalda parallel worker ishga tushmaydi.

## Production'da

Ishlayotgan VACUUM'ni `pg_stat_progress_vacuum` ko'rsatadi: ustunlar `heap_blks_total`, `heap_blks_scanned`, `heap_blks_vacuumed`, `index_vacuum_count`, `max_dead_tuple_bytes`, `dead_tuple_bytes`, `indexes_total`, `indexes_processed`, `delay_time`, `mode` (`normal`, `aggressive`, `failsafe`) va `started_by` (`manual`, `autovacuum`, `autovacuum_wraparound`). Fazalar: `initializing`, `scanning heap`, `vacuuming indexes`, `vacuuming heap`, `cleaning up indexes`, `truncating heap`, `performing final cleanup`. Real serverda quyidagi so'rov progressni beradi (laboratoriyada boshqa sessiya yo'qligi uchun u bo'sh qaytadi, shuning uchun oddiy sql bloki):

```sql
select relid::regclass as tbl, phase, mode, started_by,
       round(100.0 * heap_blks_scanned / nullif(heap_blks_total, 0), 1) as scanned_pct,
       index_vacuum_count,
       round(100.0 * dead_tuple_bytes / nullif(max_dead_tuple_bytes, 0), 1) as dead_mem_pct,
       indexes_processed || '/' || indexes_total as indexes
from pg_stat_progress_vacuum;
```

- `index_vacuum_count` birdan oshsa va `dead_mem_pct` to'lib turibdi: `maintenance_work_mem` yoki `autovacuum_work_mem` yetmayapti.
- `phase = 'vacuuming indexes'` uzoq turibdi: indekslar katta yoki ko'p; parallel vacuum, keraksiz indekslarni olib tashlash (48-dars) yoki cost limit'ni oshirish.
- `delay_time` katta: cost-based throttling vacuum'ni sekinlatmoqda (35-dars).
- Autovacuum logi (`log_autovacuum_min_duration`) `index scans`, `pages: ... removed` va `tuples: ... dead but not yet removable` qatorlarini beradi: vaqt o'tishi bilan trendni kuzating.

## Xulosa

- VACUUM uch bosqichli: heap skani (pruning, freeze, dead TID yig'ish), indeks vacuum, heap vacuum (`LP_DEAD` -> `LP_UNUSED`), keyin cleanup va truncate.
- Line pointer indeks yozuvlari tozalanmaguncha bo'shatilmaydi, aks holda indeks begona qatorni ko'rsatadi: shu sababdan `LP_DEAD` oraliq holat bor.
- Dead TID'lar `maintenance_work_mem` (autovacuum'da `autovacuum_work_mem`) bilan chegaralangan xotirada yig'iladi; to'lsa barcha indekslar qayta skanerlanadi, shuning uchun `index_vacuum_count > 1` signal.
- Dead item juda kam bo'lsa (2% sahifa chegarasi) VACUUM indekslarni o'tkazib yuboradi, `LP_DEAD` keyingi vacuum'ga qoladi; `INDEX_CLEANUP` buni boshqaradi.
- Truncate faqat oxiridagi bo'sh sahifalarni qaytaradi, `ACCESS EXCLUSIVE` qulfni kutmasdan oladi va 5 soniyadan keyin voz kechadi; `TRUNCATE false` uni o'chiradi.
- Keyingi dars: autovacuum VACUUM'ni qachon va qaysi jadvalga ishga tushirishni qanday hal qiladi.
