---
n: 89
slug: partitioning-amaliyot
title: "Partitioning amaliyoti: retention, indekslar, partition-wise join"
summary: "Partition'lar bilan kundalik ish: eski ma'lumotni DETACH va DROP bilan o'chirish (retention), yangi partition'ni CHECK cheklovi bilan ATTACH qilish, default partition bilan to'qnashuv, DETACH CONCURRENTLY va uning cheklovlari, CREATE INDEX ON ONLY va ALTER INDEX ATTACH PARTITION, partition-wise join va aggregate. Laboratoriyada rotatsiyani bajaramiz va reja o'zgarishini EXPLAIN'da ko'ramiz."
duration: 60
sources:
  - id: pg-partitioning
    note: "ddl.sgml'dagi partition'larni boshqarish bo'limi (ATTACH/DETACH, CHECK cheklovi bilan skanerlashdan qochish, indekslarni ON ONLY bilan yaratish, qulflar) va ref/alter_table.sgml'dagi ATTACH PARTITION, DETACH PARTITION [CONCURRENTLY | FINALIZE] tavsifi"
  - id: pg-query-config
    note: "config.sgml'dagi enable_partitionwise_join va enable_partitionwise_aggregate (default off), enable_partition_pruning"
  - id: rogov
    note: "Kitobdagi partitioning va rejalashtirish haqidagi fon; aniq xatti-harakat PostgreSQL 19 hujjati va laboratoriya natijalari bilan tekshirilgan"
quiz:
  - q: "Uch yildan eski ma'lumotni oylik partition'lardan o'chirish kerak. Eng arzon usul qaysi?"
    options:
      - "DELETE FROM orders WHERE created_on < ... va keyin VACUUM FULL"
      - "TRUNCATE orders"
      - "Eng eski partition'ni DETACH qilib DROP TABLE qilish"
      - "Partition'ni qatorma-qator o'chirish"
    answer: 2
    explain: "DETACH PARTITION va DROP TABLE partition'ni butun bo'lib olib tashlaydi: o'lik qator ham, VACUUM yuki ham yo'q. Katta DELETE esa millionlab o'lik qator va bloat qoldiradi (29-dars). TRUNCATE orders hamma partition'ni tozalaydi."
  - q: "Default partition bor jadvalga yangi oylik partition ATTACH qilinmoqda, lekin default'da shu oyga tegishli qatorlar bor. Nima bo'ladi?"
    options:
      - "ATTACH xato beradi: default'da yangi chegaraga tushadigan qator bor"
      - "Qatorlar ATTACH vaqtida default'dan yangi partition'ga avtomatik ko'chadi"
      - "Qatorlar default'da qoladi va yangisida takrorlanadi"
      - "ATTACH o'tadi, keyingi so'rovlar ikkala joyni birga o'qiydi"
    answer: 0
    explain: "Yangi partition qo'shilganda default partition'ning chegarasi torayadi, shuning uchun PostgreSQL default'da yangi chegaraga tushadigan qator yo'qligini tekshiradi va topsa 'updated partition constraint for default partition would be violated' xatosini beradi. Avval qatorlarni yangi jadvalga ko'chirib default'dan o'chirish kerak."
  - q: "DETACH PARTITION ... CONCURRENTLY haqida qaysi gap to'g'ri?"
    options:
      - "Tranzaksiya blokida ishlaydi va xato bo'lsa, ROLLBACK bilan to'liq qaytadi"
      - "Default partition'li jadvalda ishlaydi, chunki kuchli qulf umuman olinmaydi"
      - "Tranzaksiya blokida va default partition'li jadvalda ishlatib bo'lmaydi"
      - "Partition'ni ajratadi va undagi hamma ma'lumotni bazadan darhol o'chiradi"
    answer: 2
    explain: "Hujjatga ko'ra CONCURRENTLY ichida ikki tranzaksiya ishlatadi, birinchisida SHARE UPDATE EXCLUSIVE olinadi, parent'dan foydalanayotgan tranzaksiyalar kutiladi, ikkinchisida detach tugallanadi. Tranzaksiya blokida va default partition bor jadvalda ruxsat yo'q; to'xtatilgan bo'lsa FINALIZE bilan tugatiladi."
  - q: "Partitioned jadvalda CREATE INDEX ... ON ONLY parent (v) ni bajargandan keyin parent indeks qanday holatda bo'ladi?"
    options:
      - "Darhol valid: planner uni hamma partition'da ishlata boshlaydi"
      - "Invalid: hamma partition indekslari biriktirilgunicha"
      - "Valid: indeks hamma partition'larda avtomatik yaratiladi"
      - "Yaratilmaydi: partitioned jadvalda ON ONLY xato beradi"
    answer: 1
    explain: "ON ONLY faqat parent'da indeks yaratadi va u invalid bo'ladi. Har partition'da indeks (odatda CONCURRENTLY) yaratilib parent indeksga biriktiriladi; oxirgisi biriktirilganda parent indeks valid bo'ladi. Bu katta jadvalda yozuvlarni bloklamasdan indeks qo'shishning yo'li."
  - q: "enable_partitionwise_join yoqilganda reja qanday o'zgaradi?"
    options:
      - "Partition'lar vaqtincha bitta jadvalga birlashtirilib, keyin join qilinadi"
      - "Pruning o'chadi va har partition ikkinchi jadvalning hammasi bilan join bo'ladi"
      - "Har partition uchun majburiy ravishda alohida parallel worker ochiladi"
      - "Mos partition juftliklari alohida join qilinib, Append bilan yig'iladi"
    answer: 3
    explain: "Partition-wise join partition kalitlari bo'yicha va bir xil chegaralar bilan bo'lingan jadvallarni juft-juft join qiladi: Append ostida har partition juftligi uchun alohida join. Sozlama default o'chiq, chunki rejalashtirish xarajati ortadi."
  - q: "Hujjatga ko'ra ATTACH PARTITION vaqtida yangi jadvalni to'liq skanerlashdan qanday qochiladi?"
    options:
      - "Partition chegarasiga mos CHECK cheklovi oldindan qo'yiladi"
      - "ATTACH'dan oldin jadvalda ANALYZE ishga tushirib, statistika yig'iladi"
      - "Jadval vaqtincha UNLOGGED qilinib, keyin qaytariladi"
      - "Jadvaldagi hamma indekslar oldindan o'chirib tashlanadi"
    answer: 0
    explain: "Attach vaqtida PostgreSQL jadvalning hamma qatori partition chegarasiga mosligini skanerlab tekshiradi. Jadvalda tegishli CHECK cheklovi bo'lsa, skaner o'tkazib yuboriladi. Attach'dan keyin ortiqcha cheklovni olib tashlash tavsiya etiladi."
task:
  title: "Partition rotatsiyasi"
  prompt: |
    Starter `logs` jadvalini yaratadi: oylik range partition'lar (Yanvar, Fevral, Mart) va yuklab bo'lingan, lekin hali ulanmagan `logs_2026_04` jadvali (u `ts` uchun Aprel chegarasiga mos CHECK cheklovi bilan). Starterga buyruqlar qo'shib rotatsiyani bajaring:

    - eng eski `logs_2026_01` partition'ini parent'dan ajrating va o'chiring;
    - `logs_2026_04` ni `logs` ga Aprel partition'i sifatida ulang (`2026-04-01` dan `2026-05-01` gacha).

    Natijada `logs` Fevral, Mart va Aprel partition'lariga ega bo'lishi, Yanvar jadvali mavjud bo'lmasligi kerak.
  lang: sql
  starter: |
    create table logs (id bigint, ts date not null, msg text, primary key (id, ts)) partition by range (ts);
    create table logs_2026_01 partition of logs for values from ('2026-01-01') to ('2026-02-01');
    create table logs_2026_02 partition of logs for values from ('2026-02-01') to ('2026-03-01');
    create table logs_2026_03 partition of logs for values from ('2026-03-01') to ('2026-04-01');
    insert into logs values
      (1, '2026-01-05', 'a'), (2, '2026-01-15', 'b'), (3, '2026-01-25', 'c'),
      (4, '2026-02-10', 'd'), (5, '2026-02-20', 'e'),
      (6, '2026-03-03', 'f'), (7, '2026-03-13', 'g');

    create table logs_2026_04 (like logs including all);
    alter table logs_2026_04 add constraint logs_2026_04_ts
      check (ts >= '2026-04-01' and ts < '2026-05-01');
    insert into logs_2026_04 values
      (8, '2026-04-01', 'h'), (9, '2026-04-09', 'i'), (10, '2026-04-19', 'j'), (11, '2026-04-29', 'k');

    select tableoid::regclass as partition, count(*) from logs group by 1 order by 1;
  solution: |
    create table logs (id bigint, ts date not null, msg text, primary key (id, ts)) partition by range (ts);
    create table logs_2026_01 partition of logs for values from ('2026-01-01') to ('2026-02-01');
    create table logs_2026_02 partition of logs for values from ('2026-02-01') to ('2026-03-01');
    create table logs_2026_03 partition of logs for values from ('2026-03-01') to ('2026-04-01');
    insert into logs values
      (1, '2026-01-05', 'a'), (2, '2026-01-15', 'b'), (3, '2026-01-25', 'c'),
      (4, '2026-02-10', 'd'), (5, '2026-02-20', 'e'),
      (6, '2026-03-03', 'f'), (7, '2026-03-13', 'g');

    create table logs_2026_04 (like logs including all);
    alter table logs_2026_04 add constraint logs_2026_04_ts
      check (ts >= '2026-04-01' and ts < '2026-05-01');
    insert into logs_2026_04 values
      (8, '2026-04-01', 'h'), (9, '2026-04-09', 'i'), (10, '2026-04-19', 'j'), (11, '2026-04-29', 'k');

    alter table logs detach partition logs_2026_01;
    drop table logs_2026_01;
    alter table logs attach partition logs_2026_04 for values from ('2026-04-01') to ('2026-05-01');
    alter table logs_2026_04 drop constraint logs_2026_04_ts;

    select tableoid::regclass as partition, count(*) from logs group by 1 order by 1;
  solutionNotes: |
    - `DETACH` partition'ni mustaqil jadvalga aylantiradi: ma'lumot joyida, parent'dan ajralgan. Shundan keyin `DROP TABLE` bir lahzada hamma qatorni olib tashlaydi, o'lik qator va VACUUM yuki yo'q. Tartib muhim: avval ajratish, keyin o'chirish (parent'dagi partition'ga to'g'ridan-to'g'ri `DROP TABLE` ham ishlaydi, lekin ajratish ma'lumotni arxivlash imkonini beradi).
    - `ATTACH` vaqtida jadval skanerlanib chegaraga mosligi tekshiriladi; starterdagi CHECK cheklovi buni o'tkazib yuboradi. Hujjat attach'dan keyin ortiqcha cheklovni olib tashlashni tavsiya etadi, shuning uchun yechimda `drop constraint` bor.
    - Default partition bo'lmagani uchun attach oson: default bor bo'lganda u ham skanerlanadi va mos qator topilsa xato beradi.
    - Yuqori chegara kirmaydi: Aprel `2026-05-01` gacha, Mayning 1-kuni keyingi partition'ga tushadi.
  checklist:
    - "logs_2026_01 parent'dan ajratilgan va o'chirilgan"
    - "logs_2026_04 Aprel chegarasi bilan ulangan"
    - "parent endi Fevral, Mart va Aprel partition'larini ko'rsatadi"
    - "ma'lumot yo'qolmagan: Fevral, Mart va Aprel qatorlari saqlangan"
---

## Muammo

Partitioning yaratish oson, uni yillar davomida ishlatish qiyinroq. Ertaga yangi oy boshlanadi va unga partition kerak. Uch yildan eski ma'lumot saqlash muddatidan o'tdi va uni o'chirish kerak. Hisobot so'rovi ikkita katta jadvalni join qiladi va hamma partition'ni o'qiyapti. Indeks qo'shish kerak, lekin jadval katta, bloklab bo'lmaydi. Bu dars 88-darsdagi asosiy tushunchalarni kundalik amaliyotga o'tkazadi: partition'larni qanday qo'shish, olib tashlash, indekslash va join qilish.

Asosiy fikr: partition'ga qilinadigan har bir DDL qulf oladi va qulf turi, hajmi va tartibi muhim. Noto'g'ri tartib production'da yozuvlarni bloklaydi.

## Asosiy g'oya

Partition'lar bilan ishlashning to'rt asosiy ssenariysi bor:

1. **Retention**: eski ma'lumotni o'chirish. Partition'ni `DETACH` va `DROP` qilish ommaviy `DELETE`dan ancha tez va VACUUM yukini keltirmaydi (29-dars: o'lik qatorlar va bloat).
2. **Yangi partition qo'shish**: oldindan yaratish yoki alohida yuklab, keyin `ATTACH` qilish.
3. **Indeks qo'shish**: parent'da indeks yaratish partition'larda indeks yaratadi; katta jadvalda bu `ON ONLY` va `ATTACH` bilan bosqichma-bosqich bajariladi.
4. **So'rovni tezlashtirish**: pruning (88-dars) va partition-wise join, aggregate.

```mermaid
flowchart LR
    N["yangi oy"] --> L["alohida jadval: yuklash, indeks, CHECK"]
    L --> A["ATTACH PARTITION"]
    A --> P["partitioned jadval"]
    P --> D["DETACH PARTITION: eski oy"]
    D --> R["DROP TABLE yoki arxivga"]
```

Bu sxema "yuklash alohida, ulash keyin" naqshiga asoslangan: yangi partition parent'dan tashqarida yuklanadi va tayyor bo'lgach bir lahzada ulanadi. Hujjat ham aynan shuni tavsiya etadi: yangi ma'lumotni parent'ga ta'sir qilmasdan yuklash, tekshirish va keyin partition sifatida ulash.

## Chuqurroq: ATTACH, DETACH, indekslar va partition-wise

### ATTACH PARTITION va CHECK cheklovi

`ATTACH PARTITION` jadvalni partition qiladi. Server jadvalning hamma qatori chegaraga mosligini tekshirishi kerak, buning uchun jadvalni skanerlaydi. Jadvalda chegaraga mos `CHECK` cheklovi bo'lsa skaner o'tkazib yuboriladi, chunki cheklovning o'zi dalil. Hujjat ketma-ketligi: jadval yaratiladi, `CHECK` qo'shiladi, ma'lumot yuklanadi, `ATTACH` qilinadi, ortiqcha cheklov o'chiriladi.

Qulflar: attach parent'da `SHARE UPDATE EXCLUSIVE` (parent'dagi o'qish va yozishni bloklamaydi) va ulanayotgan jadvalda, shuningdek default partition'da (bor bo'lsa) `ACCESS EXCLUSIVE` oladi. Ulanayotgan jadval o'zi partitioned bo'lsa sub-partition'larga ham qulf kerak; CHECK cheklovi bu qulflardan ham qutqaradi.

### Default partition bilan to'qnashuv

Default partition bor bo'lsa, yangi partition qo'shilganda default'ning chegarasi torayadi: unda yangi partition'ga tushadigan qator bo'lmasligi kerak. PostgreSQL default'ni skanerlaydi va topsa xato beradi. Shuning uchun default'ga tushgan qatorlarni oldin yangi jadvalga ko'chirib, keyin attach qilinadi. Hujjat qo'shimcha tavsiya beradi: default partition'da yangi partition chegarasini istisno qiladigan `CHECK` cheklovi bo'lsa, skaner o'tkazib yuboriladi. Aks holda skaner `ACCESS EXCLUSIVE` qulf bilan default'da bajariladi, shuning uchun katta default bu amalni sekin va bloklovchi qiladi. Default'ni kichik, ideal holda bo'sh tutish kerak.

### CREATE TABLE ... PARTITION OF yoki ATTACH

Bo'sh partition'ni `CREATE TABLE ... PARTITION OF` bilan yaratish oddiy, lekin hujjatga ko'ra u partitioned jadvalda `ACCESS EXCLUSIVE` qulf talab qiladi. `ATTACH PARTITION` esa parent'da faqat `SHARE UPDATE EXCLUSIVE` oladi, shuning uchun parallel so'rovlarga mehribonroq. Bundan tashqari, alohida jadval parent'dan tashqarida yuklanadi, tekshiriladi va o'zgartiriladi, so'ng partition sifatida paydo bo'ladi. `CREATE TABLE ... (LIKE parent INCLUDING DEFAULTS INCLUDING CONSTRAINTS)` parent ta'rifini takrorlamaslikka yordam beradi. Yuklangan jadvalda attach'dan oldin `ANALYZE` ham qilib qo'yish foydali, chunki planner partition statistikasini shu jadvaldan oladi.

### DETACH PARTITION va CONCURRENTLY

Oddiy `DETACH PARTITION` partition'ni mustaqil jadvalga aylantiradi: ma'lumot joyida, aloqa uzilgan. Unga biriktirilgan indekslar ajraladi, triggerlar o'chiriladi. Oddiy `ALTER TABLE` qoidasiga ko'ra bu kuchli qulf talab qiladi va parent'dagi so'rovlar bilan navbatlashadi. `CONCURRENTLY` esa qisqartirilgan qulf bilan ishlaydi va ikki tranzaksiyadan iborat: birinchisida parent va partition'da `SHARE UPDATE EXCLUSIVE` olinadi va partition "ajralyapti" deb belgilanadi, so'ng parent'dan foydalanayotgan hamma tranzaksiya tugashini kutadi; ikkinchisida detach tugaydi. Cheklovlar hujjatda aniq: tranzaksiya blokida ishlamaydi va parent'da default partition bo'lsa ruxsat etilmaydi. Bekor qilingan yoki to'xtagan `DETACH CONCURRENTLY` ni `DETACH PARTITION ... FINALIZE` tugatadi; bir vaqtda faqat bitta partition ajralish holatida bo'lishi mumkin.

### Ulanayotgan jadvalga talablar

Jadval partition sifatida faqat ustunlari parent bilan to'liq mos kelsagina ulanadi: partition'da parent'da yo'q ustun bo'lishi mumkin emas va ustunni keyinchalik faqat partition'ga qo'shib bo'lmaydi. Shuning uchun sxema o'zgarishi (yangi ustun) parent'da bajariladi va hamma partition'ga o'tadi. `CHECK` va `NOT NULL` cheklovlari parent'dan hamma partition'ga o'tadi. Partition'ning o'zi tashqi jadval (foreign table) ham bo'lishi mumkin, masalan eski ma'lumotni boshqa serverga ko'chirish uchun, lekin hujjat ogohlantiradi: jadval tarkibi partition qoidasiga mosligini tekshirish foydalanuvchi zimmasida, attach vaqtida tashqi jadval skanerlanmaydi (90-dars).

### Indekslar: ON ONLY va ATTACH

Partitioned jadvalga oddiy `CREATE INDEX` har partition'da indeks yaratadi va hamma partition'ni qulflaydi. Katta jadvalda hujjat bosqichma-bosqich usulni beradi: `CREATE INDEX ... ON ONLY parent` faqat parent'da indeks yaratadi (u **invalid**), keyin har partition'da indeks yaratiladi (`CONCURRENTLY` bilan yozuvlarni bloklamasdan) va `ALTER INDEX parent_idx ATTACH PARTITION partition_idx` bilan biriktiriladi. Hamma partition indeksi biriktirilganda parent indeks valid bo'ladi. Unique indeks va primary key uchun partition kaliti ustunlari kerak (88-dars).

### Partition-wise join va aggregate

Odatda ikkita partitioned jadvalni join qilganda planner har jadvalning hamma partition'ini `Append` bilan birlashtirib, keyin join qiladi. **Partition-wise join** (`enable_partitionwise_join`) mos partition juftliklarini alohida join qiladi va natijalarni yig'adi. Bu faqat jadvallar bir xil partition kalitlari va mos chegaralar bilan bo'lingan, join sharti esa partition kalitlarini tenglashtirsa ishlaydi. Foyda: har juftlik kichikroq (xotiraga sig'adigan hash join, indeks bo'yicha nested loop) va partition'lar parallel ishlay oladi. **Partition-wise aggregate** (`enable_partitionwise_aggregate`) agregatni partition'lar bo'yicha alohida hisoblaydi. Ikkalasi default o'chiq. Hujjat sababini aytadi: yoqilganda `work_mem` bilan cheklangan tugunlar soni partition soniga proporsional oshishi mumkin, bu so'rov paytidagi xotira sarfini keskin ko'taradi, rejalashtirish ham xotira va CPU bo'yicha ancha qimmatlashadi. Yana bir shart: join sharti hamma partition kalitlarini o'z ichiga olishi, kalitlar bir xil turda bo'lishi va bolalar to'plamlari birma-bir mos kelishi kerak.

## Misol: retention, attach, indeks, join

Birinchi blokda retention: ikki oylik partition, 100 qator. Yanvar partition'ini ajratamiz va parent'da nimalar qolganini ko'ramiz.

```pg run
create table ev (id bigint, ts date not null, v int, primary key (id, ts)) partition by range (ts);
create table ev_2026_01 partition of ev for values from ('2026-01-01') to ('2026-02-01');
create table ev_2026_02 partition of ev for values from ('2026-02-01') to ('2026-03-01');
insert into ev select g, date '2026-01-01' + (g % 59), g from generate_series(1, 100) g;

alter table ev detach partition ev_2026_01;

select c.relname, c.relispartition from pg_class c
where c.relname like 'ev_2026%' and c.relkind = 'r' order by 1;
select count(*) as left_rows from ev;
select count(*) as detached_rows from ev_2026_01;

drop table ev_2026_01;
```

```text
 relname    | relispartition
------------+----------------
 ev_2026_01 | f
 ev_2026_02 | t
(2 rows)

 left_rows
-----------
 39
(1 row)

 detached_rows
---------------
 61
(1 row)
```

Yanvar jadvali `relispartition = f`: u mustaqil jadval, 61 qatori joyida. Parent'da 39 qator qoldi. Ajratilgan jadvalni arxivga yuborish yoki `DROP TABLE` bilan o'chirish mumkin edi. Endi default bilan to'qnashuv: default'da Mart qatori bor, Mart partition'ini ulaymiz.

```pg run
create table ev (id bigint, ts date not null, v int, primary key (id, ts)) partition by range (ts);
create table ev_2026_01 partition of ev for values from ('2026-01-01') to ('2026-02-01');
create table ev_default partition of ev default;
insert into ev values (1, '2026-03-10', 1);

create table ev_2026_03 (like ev including all);
alter table ev attach partition ev_2026_03 for values from ('2026-03-01') to ('2026-04-01');
```

```text
ERROR: updated partition constraint for default partition "ev_default" would be violated by some row
```

Xato: `ev_default` dagi Mart qatori yangi chegaraga tushadi va default'ning chegarasi buzilgan bo'lardi. Yechim: qatorni yangi jadvalga ko'chirib, default'dan o'chirib, so'ng ulash. Bu safar CHECK cheklovi ham qo'yiladi.

```pg run
create table ev (id bigint, ts date not null, v int, primary key (id, ts)) partition by range (ts);
create table ev_2026_01 partition of ev for values from ('2026-01-01') to ('2026-02-01');
create table ev_default partition of ev default;
insert into ev values (1, '2026-03-10', 1), (2, '2026-01-10', 1);

create table ev_2026_03 (like ev including all);
insert into ev_2026_03 select * from ev_default where ts >= '2026-03-01' and ts < '2026-04-01';
delete from ev_default where ts >= '2026-03-01' and ts < '2026-04-01';
alter table ev_2026_03 add constraint ev_2026_03_ts check (ts >= '2026-03-01' and ts < '2026-04-01');
alter table ev attach partition ev_2026_03 for values from ('2026-03-01') to ('2026-04-01');
alter table ev_2026_03 drop constraint ev_2026_03_ts;

select tableoid::regclass as partition, count(*) from ev group by 1 order by 1;
```

```text
 partition  | count
------------+-------
 ev_2026_01 | 1
 ev_2026_03 | 1
(2 rows)
```

Mart qatori endi `ev_2026_03` da, default bo'sh. Endi `DETACH CONCURRENTLY` va uning transaction cheklovi:

```pg run
create table ev (id bigint, ts date not null, v int, primary key (id, ts)) partition by range (ts);
create table ev_2026_01 partition of ev for values from ('2026-01-01') to ('2026-02-01');
begin;
alter table ev detach partition ev_2026_01 concurrently;
commit;
```

```text
ERROR: ALTER TABLE ... DETACH CONCURRENTLY cannot run inside a transaction block
```

Hujjatdagi cheklov: tranzaksiya blokida `CONCURRENTLY` ishlamaydi. Endi indeks: `ON ONLY` bilan parent indeks invalid bo'ladi va biriktirish bilan valid bo'ladi.

```pg run
create table ev (id bigint, ts date not null, v int, primary key (id, ts)) partition by range (ts);
create table ev_2026_01 partition of ev for values from ('2026-01-01') to ('2026-02-01');
create table ev_2026_02 partition of ev for values from ('2026-02-01') to ('2026-03-01');

create index ev_v_idx on only ev (v);
select c.relname, i.indisvalid from pg_index i join pg_class c on c.oid = i.indexrelid where i.indrelid = 'ev'::regclass order by 1;

create index ev_2026_01_v_idx on ev_2026_01 (v);
alter index ev_v_idx attach partition ev_2026_01_v_idx;
select c.relname, i.indisvalid from pg_index i join pg_class c on c.oid = i.indexrelid where i.indrelid = 'ev'::regclass order by 1;

create index ev_2026_02_v_idx on ev_2026_02 (v);
alter index ev_v_idx attach partition ev_2026_02_v_idx;
select c.relname, i.indisvalid from pg_index i join pg_class c on c.oid = i.indexrelid where i.indrelid = 'ev'::regclass order by 1;
```

```text
 relname  | indisvalid
----------+------------
 ev_pkey  | t
 ev_v_idx | f
(2 rows)

 relname  | indisvalid
----------+------------
 ev_pkey  | t
 ev_v_idx | f
(2 rows)

 relname  | indisvalid
----------+------------
 ev_pkey  | t
 ev_v_idx | t
(2 rows)
```

`ev_v_idx` parent'da invalid, bitta partition biriktirilgandan keyin ham invalid va ikkinchisidan so'ng valid bo'ldi. Parent indeks valid bo'lmaguncha planner uni ishlatmaydi. Va nihoyat partition-wise join: ikkita bir xil bo'lingan jadval, filtr va group by bilan. Avval sozlama o'chiq, keyin yoqiq.

```pg run
create table a (k int, x int, primary key (k)) partition by range (k);
create table a1 partition of a for values from (0) to (50000);
create table a2 partition of a for values from (50000) to (100000);
create table b (k int, y int, primary key (k)) partition by range (k);
create table b1 partition of b for values from (0) to (50000);
create table b2 partition of b for values from (50000) to (100000);
insert into a select g, g from generate_series(0, 99999) g;
insert into b select g, g from generate_series(0, 99999) g;
analyze a;
analyze b;

select name, setting from pg_settings where name like 'enable_partitionwise%' order by name;
explain (costs off) select a.k, count(*) from a join b on a.k = b.k where a.x < 10 group by a.k;

set enable_partitionwise_join = on;
explain (costs off) select a.k, count(*) from a join b on a.k = b.k where a.x < 10 group by a.k;
```

```text
 name                           | setting
--------------------------------+---------
 enable_partitionwise_aggregate | off
 enable_partitionwise_join      | off
(2 rows)

GroupAggregate
  Group Key: a.k
  ->  Sort
        Sort Key: a.k
        ->  Nested Loop
              ->  Append
                    ->  Seq Scan on a1 a_1
                          Filter: (x < 10)
                    ->  Seq Scan on a2 a_2
                          Filter: (x < 10)
              ->  Append
                    ->  Index Only Scan using b1_pkey on b1 b_1
                          Index Cond: (k = a.k)
                    ->  Index Only Scan using b2_pkey on b2 b_2
                          Index Cond: (k = a.k)

GroupAggregate
  Group Key: a.k
  ->  Sort
        Sort Key: a.k
        ->  Append
              ->  Nested Loop
                    ->  Seq Scan on a1 a_1
                          Filter: (x < 10)
                    ->  Index Only Scan using b1_pkey on b1 b_1
                          Index Cond: (k = a_1.k)
              ->  Nested Loop
                    ->  Seq Scan on a2 a_2
                          Filter: (x < 10)
                    ->  Index Only Scan using b2_pkey on b2 b_2
                          Index Cond: (k = a_2.k)
```

O'chiq holatda reja bitta `Nested Loop` qiladi, uning ichida ikkita `Append` (a'ning ikki partition'i va b'ning ikki partition'i alohida yig'iladi). Yoqiq holatda `Append` ostida har partition juftligi uchun alohida `Nested Loop`: a1 faqat b1 bilan, a2 faqat b2 bilan join qilinadi. Bu kamroq ish emas, lekin har juftlik mustaqil va rejalashtirish aniqroq. Natija qatorlari bir xil.

### Mashq: partition rotatsiyasi

```pg run
create table logs (id bigint, ts date not null, msg text, primary key (id, ts)) partition by range (ts);
create table logs_2026_01 partition of logs for values from ('2026-01-01') to ('2026-02-01');
create table logs_2026_02 partition of logs for values from ('2026-02-01') to ('2026-03-01');
create table logs_2026_03 partition of logs for values from ('2026-03-01') to ('2026-04-01');
insert into logs values
  (1, '2026-01-05', 'a'), (2, '2026-01-15', 'b'), (3, '2026-01-25', 'c'),
  (4, '2026-02-10', 'd'), (5, '2026-02-20', 'e'),
  (6, '2026-03-03', 'f'), (7, '2026-03-13', 'g');

create table logs_2026_04 (like logs including all);
alter table logs_2026_04 add constraint logs_2026_04_ts
  check (ts >= '2026-04-01' and ts < '2026-05-01');
insert into logs_2026_04 values
  (8, '2026-04-01', 'h'), (9, '2026-04-09', 'i'), (10, '2026-04-19', 'j'), (11, '2026-04-29', 'k');

select tableoid::regclass as partition, count(*) from logs group by 1 order by 1;
```

```pg test
select 'logs_2026_01 jadvali mavjud emas' as test,
       to_regclass('logs_2026_01') is null as ok;
select 'barg partition''lar: Fevral, Mart, Aprel' as test,
       (select string_agg(relid::text, ',' order by relid::text) from pg_partition_tree('logs') where isleaf)
         = 'logs_2026_02,logs_2026_03,logs_2026_04' as ok;
select 'Aprel chegarasi to''g''ri' as test,
       (select pg_get_expr(c.relpartbound, c.oid) from pg_class c where c.relname = 'logs_2026_04')
         = 'FOR VALUES FROM (''2026-04-01'') TO (''2026-05-01'')' as ok;
select 'parent 8 qator beradi (Fevral 2, Mart 2, Aprel 4)' as test,
       (select count(*) from logs) = 8 as ok;
select 'Aprel qatorlari parent orqali ko''rinadi' as test,
       (select count(*) from logs where ts >= '2026-04-01') = 4 as ok;
```

## Qachon qo'llamaslik kerak

- Partition qo'shish va olib tashlashni qo'lda, yodda tutib bajarmang: bu rejalashtirilgan va monitoring qilinadigan jarayon bo'lishi kerak. Bir marta unutilgan oy keyingi oyda INSERT xatosiga yoki default'ga ma'lumot to'planishiga olib keladi.
- `DETACH CONCURRENTLY` ni default partition bor jadvalda ishlatolmaysiz; uzoq tranzaksiyalar uni kutdirishi ham mumkin, shuning uchun uzoq tranzaksiyali tizimda ehtiyotkor bo'ling.
- Partition-wise join har doim foydali emas: jadvallar bir xil bo'linmagan bo'lsa ishlamaydi, partition soni ko'p bo'lsa rejalashtirish xarajati ortadi. Sozlamani global yoqishdan oldin muhim so'rovlarda EXPLAIN bilan sinang.
- Oddiy `CREATE INDEX` ni katta partitioned jadvalda tirband paytda ishga tushirmang: u hamma partition'ni qulflaydi.
- Ma'lumotni "o'chirish" o'rniga ajratib arxivlash ham kerak bo'lishi mumkin: DROP qaytarib bo'lmaydi, shuning uchun saqlash siyosatini oldindan kelishing.

## Production'da

- Partition yaratishni avtomatlashtiring: rejalashtirilgan vazifa bir necha oy oldinga partition yaratsin va saqlash muddati o'tganlarini ajratib o'chirsin. Har ikkala natijani monitoring qiling.
- Yangi partition'ni parent'dan tashqarida yuklang, `CHECK` cheklovi qo'shing, keyin `ATTACH` qiling va ortiqcha cheklovni olib tashlang: attach vaqtida skanerlash va qulf muddati qisqa bo'ladi.
- Default partition qo'ysangiz uning hajmini kuzating (`tableoid::regclass` bo'yicha qatorlar soni): u bo'sh bo'lishi kerak. Default'dagi qator keyingi `ATTACH`ni to'xtatadi.
- Katta jadvalga indeks qo'shishda `ON ONLY` + har partition'da `CREATE INDEX CONCURRENTLY` + `ATTACH` usulini ishlating. `indisvalid` bilan parent indeks tayyorligini tekshiring.
- `DETACH CONCURRENTLY` to'xtab qolsa, `pg_stat_activity` va `pg_class` dagi holatni tekshirib `FINALIZE` bilan tugating. Bir vaqtda faqat bitta partition ajralish holatida bo'ladi.
- Ajratilgan partition'ni DROP qilishdan oldin saqlash siyosati va arxiv talablarini tekshiring; DROP qaytarib bo'lmaydi.
- Rotatsiya skriptini avval staging muhitida va ma'lumot hajmi o'xshash jadvalda sinang: attach vaqti skanerlash bor-yo'qligiga (CHECK) bog'liq, `DETACH CONCURRENTLY` esa uzoq tranzaksiyalarni kutadi. Skript xato bilan to'xtasa keyingi ishga tushirishda qolgan holatni (yarim ajralgan partition, ulanmagan jadval) aniqlab davom ettira olishi kerak.
- Ajratilgan jadvalga indeks va statistika saqlanib qoladi: arxivga yuborishdan oldin uni siqish yoki boshqa tablespace'ga ko'chirish mumkin, bu esa asosiy jadvalga ta'sir qilmaydi.
- Partition-wise join va aggregate'ni so'rov darajasida (`SET LOCAL`) yoqib sinab ko'ring; foyda berganini ko'rgandan keyin sozlamani o'zgartiring.

## Xulosa

- Retention uchun partition'ni `DETACH` va `DROP` qiling: ommaviy `DELETE` o'rniga bir lahzada, o'lik qator va VACUUM yukisiz.
- Yangi partition'ni parent'dan tashqarida yuklab, mos `CHECK` cheklovi bilan `ATTACH` qiling: skanerlash o'tkazib yuboriladi; default partition bor bo'lsa u ham tekshiriladi va mos qator bo'lsa xato beradi.
- `DETACH CONCURRENTLY` yozuvlarni bloklamaydi, lekin tranzaksiya blokida va default partition bor jadvalda ishlamaydi; to'xtaganini `FINALIZE` tugatadi.
- Katta jadvalda indeksni `ON ONLY` bilan parent'da yarating (invalid) va partition indekslarini biriktirib valid qiling.
- Partition-wise join va aggregate mos partition'larni juft-juft qayta ishlaydi, default o'chiq va EXPLAIN bilan tekshirilishi kerak.
