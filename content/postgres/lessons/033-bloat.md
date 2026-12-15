---
n: 33
slug: bloat
title: "Bloat'ni o'lchash va kurashish: pgstattuple, VACUUM FULL, pg_repack"
summary: "Bloat nima va nega oddiy VACUUM uni jismonan kamaytirmaydi, uni qanday o'lchash mumkin (pg_class va pg_freespacemap bilan tezkor baho, pgstattuple va pgstatindex bilan aniq o'lchov), jadval va indeks bloat'ini yo'qotish usullari: VACUUM FULL, PostgreSQL 19 dagi REPACK va REPACK CONCURRENTLY, pg_repack kengaytmasi, REINDEX. Laboratoriyada jadval va indeks hajmi oldin va keyin, relfilenode almashishi, REPACK USING INDEX bilan fizik tartib."
duration: 55
sources:
  - id: pg-vacuum
    note: "Maintenance bo'limi 'Recovering Disk Space': oddiy VACUUM bo'sh joyni faqat jadvalning oxiridagi to'liq bo'sh sahifalar bo'lsa OS'ga qaytaradi; VACUUM FULL jadvalni yangi faylga qayta yozadi; bloat'ga qarshi muntazam VACUUM tavsiyasi"
  - id: pg-repack
    note: "pg_repack kengaytmasining hujjati: jadvalni qulfsiz qayta yozish g'oyasi, trigger bilan o'zgarishlarni log'lash, oxirida qisqa qulf, birlamchi kalit yoki unique indeks talabi. Kengaytma laboratoriyada yo'q, shuning uchun faqat tushuntiriladi; tafsilotlar loyiha hujjatidan"
  - id: rogov
    note: "Kitobdagi bloat va VACUUM FULL bo'limlari PostgreSQL 14 bo'yicha fon sifatida; PostgreSQL 19 dagi REPACK buyrug'i va VACUUM FULL ning eskirgani bu darsda REPACK ref sahifasi va vacuum.sgml dan olingan, natijalar laboratoriya bilan tekshirilgan"
quiz:
  - q: "Jadvalning 75% qatori o'chirildi va VACUUM bajarildi, lekin o'chirilgan qatorlar jadval bo'ylab tekis tarqalgan edi. pg_relation_size deyarli o'zgarmadi. Nega?"
    options:
      - "VACUUM faqat indeksni tozalaydi, jadval faylini umuman o'zgartirmaydi"
      - "VACUUM bo'sh joyni faqat jadvalning oxiridagi to'liq bo'sh sahifalar bo'lsa OS'ga qaytaradi; o'rtadagi bo'sh joy jadval ichida qayta ishlatish uchun qoladi"
      - "Server avtomatik ravishda kamaytirishni keyinga qoldiradi va keyingi checkpoint'da fayl qisqaradi"
      - "Dead tuple'lar VACUUM dan keyin ham saqlanadi, ularni faqat ANALYZE o'chiradi"
    answer: 1
    explain: "VACUUM dead tuple joyini free space map orqali qayta ishlatishga tayyorlaydi, lekin faylni qisqartira olmaydi, agar oxirgi sahifalar bo'sh bo'lmasa (truncate faqat oxiridagi bo'sh sahifalarni oladi, 30-dars). Hajmni qaytarish uchun jadvalni qayta yozish kerak."
  - q: "pgstattuple natijasida table_len = 100 MB, tuple_percent = 20, dead_tuple_percent = 5, free_percent = 70. Bu nimani bildiradi?"
    options:
      - "Jadval asosan bo'sh joydan iborat: bloat bor, VACUUM FULL yoki REPACK hajmni 5 martaga yaqin kamaytiradi"
      - "Jadvalda 70% dead tuple bor, shuning uchun autovacuum ishlamayapti"
      - "Jadval sog'lom: free_percent yuqori bo'lishi normal"
      - "Faqat 5% tuple tirik qolgan"
    answer: 0
    explain: "Tirik tuple'lar faqat 20% joyni egallaydi, 70% bo'sh joy. Bu VACUUM allaqachon dead tuple'larni tozalagan, lekin joy jadval ichida qolgan holat. Qayta yozish jadvalni 20 MB ga yaqin hajmga qisqartiradi. Dead tuple 5% esa VACUUM kutayotgan ish."
  - q: "Production jadvalida qulfsiz bloat'ni yo'qotish kerak va PostgreSQL 19 ishlatilmoqda. Qaysi variant qulf nuqtai nazaridan to'g'ri?"
    options:
      - "VACUUM FULL: u faqat qisqa vaqt SHARE qulf oladi"
      - "REPACK (oddiy): u CONCURRENTLY bo'lmasa ham faqat ROW EXCLUSIVE qulf oladi"
      - "REPACK CONCURRENTLY yoki pg_repack: asosiy ish davomida o'qish va yozish ruxsat, faqat oxirida qisqa ACCESS EXCLUSIVE qulf kerak"
      - "REINDEX: u jadvalni qayta yozadi va hech qanday qulf olmaydi"
    answer: 2
    explain: "VACUUM FULL va oddiy REPACK butun ish davomida ACCESS EXCLUSIVE qulf ushlab turadi: o'qish ham bloklanadi. CONCURRENTLY (PostgreSQL 19) va pg_repack o'zgarishlarni log'lab, oxirida almashtiradi va faqat shu paytda qisqa eksklyuziv qulf oladi. Oddiy REINDEX ham jadvalga yozishni bloklaydi (REINDEX CONCURRENTLY alohida buyruq)."
  - q: "REPACK CONCURRENTLY haqida qaysi gap hujjatga mos?"
    options:
      - "U partitioned va UNLOGGED jadvallarda ham ishlaydi"
      - "U MVCC bo'yicha to'liq xavfsiz: eski snapshot'lar jadvalni oldingidek ko'radi"
      - "Unga alohida sozlama kerak emas, standart sozlamalar yetadi"
      - "U MVCC-safe emas: repack commit bo'lgandan keyin ham eski snapshot ishlatayotgan tranzaksiya jadvalni bo'sh ko'rishi mumkin, va u replikatsiya slot'larini talab qiladi"
    answer: 3
    explain: "Hujjatdagi ogohlantirish: CONCURRENTLY MVCC-safe emas, repack commit'idan oldin olingan snapshot jadvalni bo'sh ko'radi. Yana max_repack_replication_slots va primary key yoki replica identity kerak; partitioned, unlogged va katalog jadvallarda ishlamaydi."
  - q: "Indeks hajmi jadval hajmiga nisbatan ortiqcha o'sib ketgan (indeks bloat). Jadvalning o'zi sog'lom. Eng oddiy va aniq yechim qaysi?"
    options:
      - "REINDEX (yoki REINDEX CONCURRENTLY) bilan indeksni qayta qurish"
      - "VACUUM FULL jadvalni va faqat uni qisqartiradi, indeksga tegmaydi"
      - "Indeksni o'chirish va hech qachon qayta yaratmaslik"
      - "autovacuum_vacuum_scale_factor ni oshirish"
    answer: 0
    explain: "B-tree sahifalari bir marta ajratilgandan keyin VACUUM ularni qayta ishlatishi mumkin, lekin bo'sh ko'p sahifali indeksni qisqartira olmaydi. REINDEX uni noldan quradi. Laboratoriyada 57 sahifali indeks REINDEX dan keyin 16 sahifaga tushdi. VACUUM FULL ham indekslarni qayta quradi, lekin keraksiz jadvalni ham qayta yozadi."
  - q: "Jadvalni qayta yozishdan oldin nimani tekshirish kerak? (REPACK, VACUUM FULL va pg_repack uchun umumiy)"
    options:
      - "Faqat jadvalda dead tuple yo'qligini"
      - "Faqat autovacuum yoqilganini"
      - "Diskda jadval va uning barcha indekslari yig'indisiga teng bo'sh joy borligini, chunki yangi nusxa eskisi o'chirilishidan oldin yaratiladi"
      - "Hech narsani: qayta yozish joyni faqat bo'shatadi"
    answer: 2
    explain: "REPACK ref sahifasi: jadval va barcha indekslarning vaqtinchalik nusxasi yaratiladi, shuning uchun jadval va indekslar yig'indisiga teng bo'sh disk joyi kerak. Ya'ni bloat'ni yo'qotish operatsiyasi vaqtincha disk ishlatilishini oshiradi."
task:
  title: "Bloat'ni yo'qotish: jadvalni qayta yozish"
  prompt: |
    `audit_log` jadvalida 30 000 qator bor edi, ularning 80% o'chirildi (qatorlar tekis tarqalgan) va oddiy `VACUUM` ham bajarildi. Jadval hali ham boshlang'ich hajmda. Starter oddiy `VACUUM` ni takrorlaydi va hajmni kamaytirmaydi.

    Vazifa: `audit_log` jadvalini shunday qayta yozingki, uning o'lchami boshlang'ich (`baseline` jadvalidagi) hajmning yarmidan kam bo'lsin, 6000 ta tirik qator va birlamchi kalit indeksi saqlansin, indeks hajmi ham kamaysin. Boshqa jadvallarga tegmang va `baseline` ni o'zgartirmang.
  lang: sql
  starter: |
    create table audit_log (id int primary key, payload text);
    insert into audit_log select g, repeat('a', 300) from generate_series(1, 30000) g;
    delete from audit_log where id % 5 <> 0;
    vacuum audit_log;

    create table baseline as
    select pg_relation_size('audit_log') / 8192 as table_pages,
           pg_relation_size('audit_log_pkey') / 8192 as index_pages;

    -- Hajmni qaytaring: bu yerga yozing
    vacuum audit_log;

    select pg_relation_size('audit_log') / 8192 as table_pages,
           pg_relation_size('audit_log_pkey') / 8192 as index_pages,
           (select count(*) from audit_log) as live_rows;
  solution: |
    create table audit_log (id int primary key, payload text);
    insert into audit_log select g, repeat('a', 300) from generate_series(1, 30000) g;
    delete from audit_log where id % 5 <> 0;
    vacuum audit_log;

    create table baseline as
    select pg_relation_size('audit_log') / 8192 as table_pages,
           pg_relation_size('audit_log_pkey') / 8192 as index_pages;

    repack audit_log;

    select pg_relation_size('audit_log') / 8192 as table_pages,
           pg_relation_size('audit_log_pkey') / 8192 as index_pages,
           (select count(*) from audit_log) as live_rows;
  solutionNotes: |
    - `VACUUM` o'chirilgan qatorlar joyini bo'shatadi, lekin qatorlar tekis tarqalgani uchun jadval oxirida to'liq bo'sh sahifa yo'q va fayl qisqarmaydi. Hajmni qaytarish uchun jadval yangi faylga qayta yoziladi.
    - PostgreSQL 19 da `REPACK audit_log` (yoki eski nom `VACUUM FULL audit_log`) jadvalni va uning hamma indekslarini yangi faylda qayta quradi; yig'indi disk joyi vaqtincha ikki barobar kerak bo'ladi.
    - Indeks ham qisqaradi, chunki qayta yozishda indekslar noldan quriladi. Faqat indeks katta bo'lsa `REINDEX INDEX audit_log_pkey` yetadi.
    - Production'da bu buyruq jadvalni ACCESS EXCLUSIVE bilan qulflaydi. Qulfsiz variant `REPACK (CONCURRENTLY)` yoki `pg_repack`.
  checklist:
    - "Oddiy VACUUM nega jadval hajmini kamaytirmaganini tushuntira olaman"
    - "Jadvalni qayta yozish buyrug'ini tanladim (REPACK yoki VACUUM FULL)"
    - "Jadval va indeks hajmi ikkalasi ham kamayganini tekshirdim"
    - "Qayta yozishda ACCESS EXCLUSIVE qulf kerakligini va qulfsiz variantlarni bilaman"
---

## Muammo

Mijoz jadvalida 20 000 qator bor edi, kechqurun eski yozuvlarni tozalash skripti 15 000 tasini o'chirdi. Ertasi kuni DBA diskni ko'radi: hajm bir baytga ham kamaymagan. U `VACUUM` ni qo'lda ishga tushiradi. Hajm baribir o'sha-o'sha. "VACUUM ishlamayaptimi?" degan savol tug'iladi.

VACUUM ishlayapti: dead tuple'lar tozalangan va ular egallagan joy keyingi INSERT va UPDATE'lar uchun tayyor. Lekin fayl qisqarmagan. 29-darsda bloat nima ekanini ko'rgan edik: jadval ichidagi, tirik ma'lumotga kerak bo'lmagan joy. Bu darsning savollari uchta: bloat'ni qanday o'lchash mumkin, qachon u haqiqatan muammo va uni jismonan qanday yo'qotish mumkin.

Muammo shundaki, bloat'ning o'zi har doim yomon emas. Jadval o'z ish rejimida barqaror o'lchamga yetgan bo'lsa, ichidagi bo'sh joy keyingi yozuvlar uchun zaxira bo'lib xizmat qiladi. Yomon holat bu: jadvaldagi ma'lumotning katta qismi bir martalik o'chirilgan, endi bu joyni hech narsa to'ldirmaydi va har bir so'rov shu bo'sh sahifalarni ham o'qib o'tishga majbur.

## Asosiy g'oya

Bloat ikki turga bo'linadi: jadval bloat'i va indeks bloat'i. Ularning sababi bir xil: MVCC eski versiyalarni darhol o'chirmaydi (29-dars), VACUUM esa ularning joyini bo'shatadi, lekin fayl ichida. Fayl o'lchami faqat bitta holatda kamayadi: jadvalning oxiridagi sahifalar to'liq bo'sh bo'lsa, VACUUM ularni truncate qiladi (30-dars). Qatorlar tekis o'chirilgan jadvalda oxirgi sahifada hech bo'lmaganda bitta tirik qator qoladi va truncate ishlamaydi.

Shuning uchun bloat bilan kurashish ikki bosqichli:

1. **O'lchash.** Haqiqiy tirik ma'lumot hajmini fayl hajmi bilan solishtirish. Tezkor baho usuli `pg_class` va free space map bilan, aniq usul `pgstattuple` kengaytmasi bilan.
2. **Qayta yozish.** Faqat o'lchov bloat katta ekanini ko'rsatganda: jadvalni yangi faylga yig'ib yozish. Bu `VACUUM FULL`, PostgreSQL 19 da `REPACK`, qulfsiz variant uchun `REPACK (CONCURRENTLY)` yoki tashqi `pg_repack`.

Qayta yozish har doim qimmat: butun jadval va uning indekslari ko'chiriladi, vaqtincha disk ikki barobar kerak, oddiy variantlarda esa jadval to'liq qulflanadi. Shuning uchun bloat'ni oldini olish (to'g'ri sozlangan autovacuum, 31-dars) uni yo'qotishdan arzon.

## Chuqurroq: o'lchash va qayta yozish vositalari

### Tezkor baho

Qo'shimcha kengaytmasiz ham o'lchash mumkin. Bir usul: jadval fayl hajmini (`pg_relation_size`) tirik qatorlar sonini o'rtacha qator uzunligiga ko'paytirib, sahifa hajmiga bo'lgan natija bilan solishtirish. Qator uzunligiga sarlavha (24 bayt) va line pointer (4 bayt) qo'shiladi, sahifa sarlavhasi 24 bayt. Bu formula hamma narsani hisobga olmaydi (alignment, TOAST, fillfactor), shuning uchun u faqat yo'nalish beradi: 20% farq muhim emas, 3 barobar farq muhim.

Ikkinchi usul `pg_freespacemap` kengaytmasi: uning `pg_freespace(relation)` funksiyasi har sahifada free space map hisoblagan bo'sh joyni ko'rsatadi. Yig'indisini fayl hajmiga bo'lsak, bo'sh joy ulushi chiqadi. VACUUM free space map'ni yangilagan bo'lishi kerak, aks holda raqamlar eskirgan.

### pgstattuple va pgstatindex

`pgstattuple` kengaytmasi (contrib moduli) jadvalni haqiqatan o'qib, aniq raqam beradi. `pgstattuple('jadval')` quyidagi ustunlarni qaytaradi: `table_len` (fayl uzunligi, bayt), `tuple_count` va `tuple_len` va `tuple_percent` (tirik tuple'lar), `dead_tuple_count` va `dead_tuple_len` va `dead_tuple_percent` (dead tuple'lar), `free_space` va `free_percent` (bo'sh joy). Bloat'ni baholashda asosiy raqam `free_percent` + `dead_tuple_percent`: ularning yig'indisi qayta yozish bilan qaytariladigan ulush.

```sql
create extension pgstattuple;

select table_len, tuple_percent, dead_tuple_percent, free_percent
from pgstattuple('public.orders');
```

Eslatma: `pgstattuple` butun jadvalni o'qiydi va faqat o'qish qulfini oladi, shuning uchun natija oniy surat emas, katta jadvalda esa I/O yuklaydi. Yengilroq variant `pgstattuple_approx`: u visibility map'dan foydalanib, all-visible sahifalarni o'qimaydi va yaqinlashtirilgan natija beradi. Indekslar uchun `pgstatindex('indeks_nomi')` ishlatiladi: u B-tree uchun `leaf_pages`, `empty_pages`, `deleted_pages`, `avg_leaf_density` va `leaf_fragmentation` ni qaytaradi. Zich indeksda `avg_leaf_density` 90 atrofida bo'ladi, past qiymat va ko'p bo'sh sahifa indeks bloat belgisi.

Bu laboratoriyada `pgstattuple` mavjud emas (`CREATE EXTENSION` xato beradi), shuning uchun yuqoridagi blok oddiy SQL sifatida berilgan va ishga tushirilmaydi. Quyidagi misolda biz uning o'rniga `pg_freespacemap` va fayl hajmidan foydalanamiz.

### VACUUM FULL va REPACK

`VACUUM FULL` jadvalni yangi faylga, faqat tirik qatorlarni ko'chirib, qayta yozadi va keyin eski faylni o'chiradi. Indekslar noldan quriladi. Natijada jadval ham, indekslar ham zich bo'ladi, `relfilenode` o'zgaradi. Butun ish davomida jadvalda `ACCESS EXCLUSIVE` qulf ushlanadi: o'qish va yozish kutadi.

PostgreSQL 19 da bu buyruqning o'rnini `REPACK` egallaydi. Hujjat bo'yicha `VACUUM FULL` opsiyasi eskirgan (deprecated) va `REPACK` kabi ishlaydi, `CLUSTER` ham `REPACK USING INDEX` bilan almashtirilgan. Sintaksis:

```sql
REPACK [ ( VERBOSE, ANALYZE, CONCURRENTLY ) ] jadval [ USING INDEX [ indeks ] ];
```

`USING INDEX` bilan jadval qatorlari indeks tartibida joylashtiriladi (clustering). Bu bir martalik amal: keyingi INSERT va UPDATE'lar tartibni saqlamaydi, shuning uchun fillfactor pastroq qilinsa foydali. `ANALYZE` opsiyasi qayta yozilgan jadvalga statistikani yangilaydi: qayta yozishdan keyin planner uchun bu kerak. Jarayonni `pg_stat_progress_repack` view'sida kuzatish mumkin.

`CONCURRENTLY` opsiyasi jadvalni qayta yozish davomida boshqa tranzaksiyalarga o'qish va yozishga ruxsat beradi: o'zgarishlar mantiqiy dekodlash orqali ushlanib, oxirida yangi nusxaga qo'llanadi va faqat almashtirish vaqtida qisqa eksklyuziv qulf kerak bo'ladi. Cheklovlari: jadvalda primary key yoki replica identity bo'lishi kerak, `max_repack_replication_slots` sozlanishi kerak, partitioned, unlogged va katalog jadvallarida ishlamaydi, va u MVCC-safe emas: commit'dan oldin olingan snapshot jadvalni bo'sh ko'rishi mumkin. Shuning uchun uzoq snapshot ushlab turgan tranzaksiyalar bo'lsa, ehtiyot bo'lish kerak.

Barcha variantlarga umumiy narsa: REPACK jadval va barcha indekslarning vaqtinchalik nusxasini yaratadi, shuning uchun diskda ularning yig'indisiga teng bo'sh joy kerak. Katta jadvalni qayta yozish bir uzun tranzaksiya bo'lgani uchun u boshqa jadvallarda dead tuple tozalashga ham to'sqinlik qiladi: `pg_stat_activity.backend_xid` ni kuzatish tavsiya etiladi.

### pg_repack

19 dan oldingi versiyalarda qulfsiz variant faqat `pg_repack` kengaytmasi edi, uni ko'p joyda hozir ham ishlatishadi. U yangi jadval yaratadi, eski jadvaldagi o'zgarishlarni trigger bilan log jadvaliga yozadi, ma'lumotni ko'chiradi, log'ni qo'llaydi va oxirida faylni almashtirish uchun qisqa eksklyuziv qulf oladi. Jadvalda primary key yoki NOT NULL ustundagi unique indeks bo'lishi kerak. U ham ikki barobar disk talab qiladi. Bu kengaytma laboratoriyada yo'q va PostgreSQL yadrosida emas: server tomoniga o'rnatiladi va alohida buyruq sifatida ishga tushiriladi:

```sql
create extension pg_repack;
-- keyin shell'dan: pg_repack -d mydb -t public.orders
```

REPACK CONCURRENTLY yadroda bo'lgani uchun 19 va keyingi versiyalarda u kengaytma o'rnatish va moslikni tekshirish zaruratini yo'qotadi. Eski versiyalarda esa pg_repack hali ham asosiy vosita.

### Indeks bloat'i va REINDEX

Indeks bloat'ini jadvalnikidan alohida yo'q qilish mumkin: `REINDEX INDEX nom` indeksni noldan quradi. Bu jadvalni qayta yozmaydi, faqat indeksni. `REINDEX CONCURRENTLY` yozishni bloklamasdan quradi, lekin sekinroq. `VACUUM FULL` va `REPACK` ham indekslarni qayta quradi, shuning uchun alohida REINDEX kerak emas.

## Misol: bloat'ni hosil qilib o'lchash va yo'qotish

Birinchi blokda 20 000 qatorli jadval yaratamiz, 4 tadan 3 tasini tekis o'chiramiz va VACUUM qilamiz. Fayl hajmi, bo'sh joy va tirik ma'lumot bahosi yonma-yon ko'rinadi.

```pg run
create extension pg_freespacemap;
create table acc (id int primary key, note text);
insert into acc select g, repeat('x', 200) from generate_series(1, 20000) g;
analyze acc;
select pg_relation_size('acc') / 8192 as pages_full,
       (select sum(avail) from pg_freespace('acc')) as free_bytes;

delete from acc where id % 4 <> 0;
vacuum acc;

select pg_relation_size('acc') / 8192 as pages,
       (select count(*) from acc) as live,
       (select sum(avail) from pg_freespace('acc')) as free_bytes,
       round((select sum(avail) from pg_freespace('acc'))::numeric / pg_relation_size('acc') * 100) as free_pct;
select pg_relation_size('acc_pkey') / 8192 as idx_pages;
select ceil(count(*) * (avg(pg_column_size(a.*)) + 28) / (8192 - 24)) as est_pages from acc a;
```

```text
 pages_full | free_bytes
------------+------------
 589        | 75264
(1 row)

 pages | live | free_bytes | free_pct
-------+------+------------+----------
 589   | 5000 | 3563872    | 74
(1 row)

 idx_pages
-----------
 57
(1 row)

 est_pages
-----------
 160
(1 row)
```

Jadval 589 sahifada qoldi (to'ldirilgan paytdagidek), lekin bo'sh joy 75 KB dan 3.5 MB ga o'sdi: 74% fayl bo'sh. 5000 tirik qator uchun tirik ma'lumot sahifalari 160 ta atrofida (`est_pages`). Bloat 589 / 160, ya'ni 3.7 barobarga yaqin. Indeks ham 57 sahifa bo'lib qoldi: u ham o'chirishdan qisqarmagan.

Ikkinchi blokda bir jadvalning ketma-ket uch holatini `sizes` jadvaliga yozib, VACUUM FULL ni solishtiramiz. `new_file` ustuni: jadval fayli birinchi holatdagi fayldan farq qiladimi.

```pg run
create extension pg_freespacemap;
create table acc (id int primary key, note text);
create table sizes (stage text, table_pages int, index_pages int, free_bytes bigint, node oid);
create view now_sizes as
select pg_relation_size('acc') / 8192 as table_pages,
       pg_relation_size('acc_pkey') / 8192 as index_pages,
       coalesce((select sum(avail) from pg_freespace('acc')), 0) as free_bytes,
       (select relfilenode from pg_class where relname = 'acc') as node;

insert into acc select g, repeat('x', 200) from generate_series(1, 20000) g;
insert into sizes select '1 insert', * from now_sizes;

delete from acc where id % 4 <> 0;
vacuum acc;
insert into sizes select '2 vacuum', * from now_sizes;

vacuum full acc;
insert into sizes select '3 vacuum full', * from now_sizes;

select stage, table_pages, index_pages, free_bytes,
       node <> first_value(node) over (order by stage) as new_file
from sizes order by stage;
```

```text
 stage         | table_pages | index_pages | free_bytes | new_file
---------------+-------------+-------------+------------+----------
 1 insert      | 589         | 57          | 75264      | f
 2 vacuum      | 589         | 57          | 3563872    | f
 3 vacuum full | 148         | 16          | 0          | t
(3 rows)
```

VACUUM jadval va indeks hajmini o'zgartirmadi, faqat `free_bytes` ni oshirdi: joy bo'shadi, lekin fayl ichida. VACUUM FULL jadvalni 589 dan 148 sahifaga, indeksni 57 dan 16 ga tushirdi, bo'sh joy 0 bo'ldi va fayl yangisiga almashdi. Hajm 4 barobar kamaydi, bu esa hisoblangan `est_pages` = 160 ga yaqin: baho to'g'ri yo'nalishni ko'rsatgan edi.

Faqat indeks katta bo'lib qolgan, jadval esa me'yorda bo'lsa, REINDEX yetadi:

```pg run
create table acc (id int primary key, note text);
insert into acc select g, repeat('x', 200) from generate_series(1, 20000) g;
delete from acc where id % 4 <> 0;
vacuum acc;
select pg_relation_size('acc_pkey') / 8192 as idx_before;
reindex index acc_pkey;
select pg_relation_size('acc_pkey') / 8192 as idx_after;
```

```text
 idx_before
------------
 57
(1 row)

 idx_after
-----------
 16
(1 row)
```

Indeks 57 dan 16 sahifaga tushdi, jadval fayliga tegilmadi. Oxirgi blokda REPACK USING INDEX qatorlarning fizik tartibini qanday o'zgartirishini ko'ramiz. Jadvalga qatorlarni teskari tartibda yozamiz, fizik tartib (`ctid` bo'yicha) shu tartibni takrorlaydi:

```pg run
create table ev (id int primary key, note text);
insert into ev select g, 'x' from generate_series(20, 1, -1) g;
select string_agg(id::text, ',' order by ctid) as before from ev;
repack ev using index ev_pkey;
select string_agg(id::text, ',' order by ctid) as after from ev;
```

```text
 before
----------------------------------------------------
 20,19,18,17,16,15,14,13,12,11,10,9,8,7,6,5,4,3,2,1
(1 row)

 after
----------------------------------------------------
 1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20
(1 row)
```

Qayta yozishdan keyin qatorlar indeks tartibida (1 dan 20 gacha) joylashgan. Bu `ORDER BY` ni kafolatlamaydi (kafolat faqat ORDER BY bilan beriladi), lekin diapazon so'rovlari uchun jismoniy yaqinlikni beradi.

Endi o'zingiz urinib ko'ring. Starter hajmni kamaytirmaydi: oddiy VACUUM yetarli emas. Jadvalni qayta yozadigan buyruqni qo'shing.

```pg run
create table audit_log (id int primary key, payload text);
insert into audit_log select g, repeat('a', 300) from generate_series(1, 30000) g;
delete from audit_log where id % 5 <> 0;
vacuum audit_log;

create table baseline as
select pg_relation_size('audit_log') / 8192 as table_pages,
       pg_relation_size('audit_log_pkey') / 8192 as index_pages;

-- Hajmni qaytaring: bu yerga yozing
vacuum audit_log;

select pg_relation_size('audit_log') / 8192 as table_pages,
       pg_relation_size('audit_log_pkey') / 8192 as index_pages,
       (select count(*) from audit_log) as live_rows;
```

```pg test
select 'jadval hajmi boshlang''ich hajmning yarmidan kam' as test,
       pg_relation_size('audit_log') / 8192 < (select table_pages from baseline) / 2 as ok;
select '6000 ta tirik qator saqlangan' as test,
       (select count(*) from audit_log) = 6000 as ok;
select 'birlamchi kalit indeksi mavjud' as test,
       exists (select 1 from pg_indexes where tablename = 'audit_log' and indexname = 'audit_log_pkey') as ok;
select 'indeks hajmi kamaygan' as test,
       pg_relation_size('audit_log_pkey') / 8192 < (select index_pages from baseline) as ok;
select 'baseline o''zgarmagan (1 qator)' as test,
       (select count(*) from baseline) = 1 as ok;
```

## Qachon qo'llamaslik kerak

- **Bloat kichik yoki barqaror bo'lsa.** Jadval doimiy UPDATE'lar ostida ma'lum o'lchamda turibdi, ichidagi bo'sh joy keyingi yozuvlar uchun ishlatiladi. Uni qisqartirsangiz, jadval yana o'sadi va faylni kengaytirishning o'zi qimmat.
- **Jadval juda kichik bo'lsa.** Bir necha MB li jadvalda bloat'ni yo'qotish foydasi yo'q, o'lchash va qulf narxi yuqori.
- **Wraparound uchun REPACK ishlatmang.** REPACK `relfrozenxid` ni ham oldinga suradi, lekin uni 19 hujjati bu maqsadga tavsiya etmaydi: u butun jadvalni va indekslarni qayta yozadi, VACUUM'dan ancha sekin va oxirida muvaffaqiyatsiz bo'lishi mumkin (32-dars).
- **Diskda joy kam bo'lsa.** Qayta yozish vaqtincha jadval va indekslar yig'indisiga teng qo'shimcha joy talab qiladi. Joy tugasa operatsiya to'xtaydi.
- **Sabab hal qilinmagan bo'lsa.** Uzoq tranzaksiya yoki sust autovacuum bloat'ni yaratayotgan bo'lsa, REPACK vaqtinchalik yordam beradi, bloat esa qaytadi. Avval sababni toping (35-dars).

## Production'da

Bloat'ni qo'lda tekshirishga emas, monitoringga aylantiring: `pgstattuple_approx` yoki `pg_class` asosidagi baho bilan eng katta jadvallarni haftada bir marta o'lchang va tendensiyani kuzating. Bir martalik raqam kam ma'lumot beradi, o'sish tezligi esa muhim. Indekslar uchun `pgstatindex` va hajmning jadval hajmiga nisbati.

Qayta yozish kerak bo'lganda tartib: avval `ANALYZE` va o'lchash, keyin yengil variantdan boshlash (indeks bloat'i uchun `REINDEX CONCURRENTLY`), jadval uchun esa REPACK. Ish soatlaridan tashqarida va ko'rsatilgan diskni tekshirib bajaring. `lock_timeout` ni belgilang: qulf olish uchun uzoq kutib, boshqa so'rovlarni to'xtatib qo'ymasligi uchun. 19 da `REPACK (CONCURRENTLY)` ni sinab ko'rishdan oldin `max_repack_replication_slots` va MVCC cheklovini hisobga oling; eski versiyalarda `pg_repack` ishlatiladi va uning o'z cheklovlari bor.

Replikalar uchun: qayta yozish katta WAL hajmini hosil qiladi, replika orqada qolishi mumkin. Bloat qaytib kelmasligi uchun sababni yo'qoting: jadval darajasida `autovacuum_vacuum_scale_factor` ni pasaytiring, uzoq tranzaksiyalarni toping, ommaviy o'chirishni bo'laklarga bo'ling yoki partitioning bilan eski partitsiyani `DROP` qiling (u bloat qoldirmaydi).

## Xulosa

- Oddiy VACUUM bo'shatgan joyni jadval ichida qoldiradi va faylni faqat oxiridagi to'liq bo'sh sahifalar bo'lsa qisqartiradi; hajmni qaytarish uchun jadvalni qayta yozish kerak.
- Bloat'ni `pg_relation_size` va `pg_freespace` bilan yo'nalish uchun, `pgstattuple` (jadval) va `pgstatindex` (indeks) bilan aniq o'lchash mumkin; qaror o'sish tendensiyasiga qarab olinadi.
- `VACUUM FULL` va PostgreSQL 19 dagi `REPACK` jadval va indekslarni yangi faylga yig'ib yozadi, lekin butun vaqt davomida `ACCESS EXCLUSIVE` qulf ushlaydi va vaqtincha ikki barobar disk talab qiladi.
- Qulfsiz variantlar: `REPACK (CONCURRENTLY)` (19, MVCC-safe emas, replikatsiya slot'lari va primary key kerak) va `pg_repack` kengaytmasi (trigger va log jadvali, oxirida qisqa qulf).
- Faqat indeks bloat'i bo'lsa `REINDEX` (yoki `REINDEX CONCURRENTLY`) yetadi; REPACK wraparound'dan himoya vositasi emas.
