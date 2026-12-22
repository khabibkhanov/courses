---
n: 55
slug: extended-stats
title: "Extended statistics: bog'liq ustunlar"
summary: "Planner ustunlarni mustaqil deb ko'paytiradi, bog'liq ustunlarda bu kam baholashga olib keladi. CREATE STATISTICS ko'p ustunli yoki ifodali statistika obyektini yaratadi (ANALYZE to'ldiradi): dependencies (funksional bog'lanish, AND tenglik), ndistinct (GROUP BY va DISTINCT guruhlar soni), mcv (ustun kombinatsiyalari ro'yxati, tenglik va tengsizlik, AND/OR) va ifodalar statistikasi. pg_statistic_ext, pg_stats_ext va qachon foyda bermasligi."
duration: 55
sources:
  - id: pg-multivariate
    note: "Multivariate Statistics Examples (planstats) va CREATE STATISTICS sahifasi: dependencies, ndistinct, mcv va ifoda statistikasi misollari, ularning cheklovlari (dependencies faqat o'zgarmas bilan tenglik va IN uchun)"
  - id: pg-planner-stats
    note: "Performance Tips, 'Extended Statistics' bo'limi: statistika obyekti ma'lumotni ANALYZE yig'ishi, tanlama hajmi target bilan oshishi va faqat kerakli ustun guruhlari uchun yaratish tavsiyasi"
  - id: rogov
    note: "Kitobdagi ko'p o'zgaruvchili statistika qismi fon sifatida; bu darsdagi barcha natijalar va cheklovlar PostgreSQL 19 hujjati, src/backend/statistics/README va laboratoriya bilan qayta tekshirilgan"
quiz:
  - q: "places jadvalida zip ustuni city ni to'liq aniqlaydi. WHERE city = 'c3' AND zip = 1012 uchun statistika obyektisiz planner 13 qator kutdi, haqiqatda 250. Sababi nima?"
    options:
      - "Statistika eskirgan: ANALYZE'dan so'ng alohida statistikaning o'zi 250 beradi"
      - "Planner ikki shartni mustaqil deb hisoblab, selectivity'larini ko'paytirdi"
      - "city ustunida indeks yo'q, shuning uchun planner qatorlarni kam baholadi"
      - "work_mem yetmagani uchun planner natijani kichikroq qilib hisoblab qo'ydi"
    answer: 1
    explain: "Oddiy statistika ustun bo'yicha alohida: city uchun 1/20, zip uchun 1/80, ko'paytma 1/1600, ya'ni 12.5 (rows=13). Haqiqatda zip city ni aniqlagani uchun faqat zip sharti ahamiyatli va natija 250. Bu mustaqillik farazining xatosi, baho kam."
  - q: "CREATE STATISTICS ... (dependencies) ON city, zip FROM places buyrug'idan keyin bahoni nima o'zgartiradi?"
    options:
      - "CREATE STATISTICS'ning o'zi jadvalni o'qib, statistikani darhol hisoblaydi"
      - "Keyingi autovacuum: qo'lda ANALYZE bu obyektni to'ldirmay o'tib ketadi"
      - "Hech narsa: dependencies planner uchun flag, u ma'lumot yig'ishni talab qilmaydi"
      - "ANALYZE: CREATE katalog yozuvini ochadi, ma'lumotni esa ANALYZE yig'adi"
    answer: 3
    explain: "Hujjatga ko'ra CREATE STATISTICS faqat katalogda yozuv yaratadi, ma'lumotni ANALYZE (qo'lda yoki avtomatik) yig'adi. Shuning uchun buyruqdan keyin darhol ANALYZE chaqirish kerak: laboratoriyada shundan keyingina baho 13 dan 250 ga o'zgardi."
  - q: "city = 'c3' AND zip = 1040 so'rovi (zip 1040 boshqa shaharga tegishli, haqiqiy natija 0 qator) uchun dependencies statistikasi qancha baho beradi va nega?"
    options:
      - "250: dependencies qiymatlar juftining mos emasligini bilmaydi"
      - "0: dependencies bunday juftlik yo'qligini biladi va shuni oladi"
      - "20000: mos kelmagan juftlikda planner ikkala filtrni tashlaydi"
      - "13: mos kelmagan juftlikda dependencies qo'llanmay, ko'paytiriladi"
    answer: 0
    explain: "Dependencies faqat dependency darajasini saqlaydi, qiymatlar juftini emas. Hujjat: planner shartlarni mos deb hisoblaydi, mos bo'lmasa to'g'ri baho nol bo'ladi, lekin bu hisobga olinmaydi. Qiymat kombinatsiyalarini mcv statistikasi biladi: unda shu so'rov rows=1 berdi."
  - q: "GROUP BY city, zip uchun planner 1600 guruh kutdi (20 * 80), haqiqatda 80. Qaysi statistika turi bu bahoni tuzatadi?"
    options:
      - "dependencies"
      - "ndistinct"
      - "default_statistics_target ni oshirish"
      - "mcv bilan bir xil natija beradigan faqat expressions"
    answer: 1
    explain: "GROUP BY va DISTINCT uchun ustunlar birlashmasining noyob qiymatlari soni kerak, buni ndistinct statistikasi saqlaydi (laboratoriyada n_distinct = 80, rows=80). Dependencies faqat WHERE dagi tenglik bahosiga ta'sir qiladi, target esa ustunlarning o'z statistikasini aniqlashtiradi, kombinatsiyani emas."
  - q: "WHERE city = 'c3' AND zip < 1014 so'rovi uchun dependencies bahoni tuzatmadi (rows=175, haqiqatda 500), mcv statistikasi esa tuzatdi (rows=500). Nima uchun?"
    options:
      - "dependencies diapazon shartida juda sekin, shuning uchun uni o'tkazib yuboradi"
      - "mcv istalgan shartda dependencies'dan aniq, chunki u butun jadvalni o'qiydi"
      - "dependencies faqat tenglik va IN uchun, mcv esa tengsizlikni ham qo'llay oladi"
      - "zip < 1014 indeks ishlatgani uchun dependencies statistikasi e'tiborga olinmagan"
    answer: 2
    explain: "Hujjat va README: dependencies tenglik (va IN) uchun, mcv esa tenglik va tengsizlik shartlari, AND/OR/NOT uchun. Shuning uchun range shart bor joyda mcv foydali. Narxi: mcv ro'yxati qiymatlarni saqlaydi, ko'proq joy va ANALYZE vaqti talab qiladi."
  - q: "abs(amount - 500) < 10 uchun default baho 6667 (1/3) edi. Quyidagilardan qaysi biri bahoni 372 ga tushirdi?"
    options:
      - "Ifoda statistikasi: ON (abs(amount - 500)) obyekti va ANALYZE"
      - "SET enable_seqscan = off: planner bahoni indeks orqali qayta hisoblaydi"
      - "random_page_cost'ni kamaytirish: indeks yo'li aniqroq baho beradi"
      - "amount ustunining statistics target'ini oshirib, ANALYZE qilish"
    answer: 0
    explain: "Ifoda statistikasi ifoda qiymatlari uchun alohida MCV va histogram yig'adi, shuning uchun default o'rniga haqiqiy taqsimot ishlatiladi (rows=372, haqiqiy 380). Oddiy ustun statistikasini oshirish ifodaga ta'sir qilmaydi, cost parametrlari esa baho emas, narxni o'zgartiradi."
  - q: "Production'da 40 ta jadvalning hamma ustun juftlari uchun statistika obyekti yaratish g'oyasi nega yomon?"
    options:
      - "Postgres bir jadvalda bitta statistika obyektini qo'llaydi, qolganlari xato beradi"
      - "Har bir obyekt jadvalga lock qo'yib turadi va yozuvlarni doimiy ravishda bloklaydi"
      - "Statistika obyektlari superuser'ga ko'rinadi, ilova planner'i ulardan foydalanmaydi"
      - "ANALYZE va rejalash qimmatlashadi, keraksiz kombinatsiyalar esa hech qanday foyda bermaydi"
    answer: 3
    explain: "Hujjat dependencies, ndistinct va mcv'ni faqat aslida bog'liq yoki birga ishlatiladigan ustunlar uchun yaratishni maslahat beradi: qolgan hollarda ANALYZE va rejalash vaqti bekorga ketadi. Umumiy chegara: obyektda eng ko'pi bilan 8 ta ustun yoki ifoda."
task:
  title: "Bog'liq ustunlar uchun statistika obyekti"
  prompt: |
    Boshlang'ich kod `places` jadvalini yaratadi (20000 qator, `zip` ustuni `city` ni to'liq aniqlaydi) va faqat `ndistinct` statistika obyektini beradi. `GROUP BY city, zip` bahosi tuzalgan, lekin `city = 'c3' AND zip = 1012` bahosi hamon 13 (haqiqatda 250).

    Vazifa: `city` va `zip` ustunlari uchun yana bitta statistika obyekti yarating, u tenglik shartlari bog'liqligini saqlaydigan turni (`dependencies` yoki `mcv`) o'z ichiga olsin va `ANALYZE` ni qayta ishga tushiring. Mavjud `places_nd` obyektini o'chirmang: uning ustidagi `GROUP BY` bahosi buzilmasligi kerak.
  lang: sql
  starter: |
    create table places (id int primary key, city text not null, zip int not null, note text);
    insert into places
    select g, 'c' || ((g % 80) / 4), g % 80 + 1000, 'n' || (g % 7)
    from generate_series(1, 20000) g;

    create statistics places_nd (ndistinct) on city, zip from places;
    analyze places;

    create function estimate_rows(q text) returns numeric
    language plpgsql as $$
    declare
      j json;
    begin
      execute 'explain (format json) ' || q into j;
      return (j->0->'Plan'->>'Plan Rows')::numeric;
    end $$;

    select estimate_rows('select * from places where city = ''c3'' and zip = 1012') as filter_rows,
           estimate_rows('select city, zip from places group by city, zip') as group_rows;
  solution: |
    create table places (id int primary key, city text not null, zip int not null, note text);
    insert into places
    select g, 'c' || ((g % 80) / 4), g % 80 + 1000, 'n' || (g % 7)
    from generate_series(1, 20000) g;

    create statistics places_nd (ndistinct) on city, zip from places;
    analyze places;

    create function estimate_rows(q text) returns numeric
    language plpgsql as $$
    declare
      j json;
    begin
      execute 'explain (format json) ' || q into j;
      return (j->0->'Plan'->>'Plan Rows')::numeric;
    end $$;

    create statistics places_dep (dependencies, mcv) on city, zip from places;
    analyze places;

    select estimate_rows('select * from places where city = ''c3'' and zip = 1012') as filter_rows,
           estimate_rows('select city, zip from places group by city, zip') as group_rows;
  solutionNotes: |
    - `ndistinct` faqat noyob kombinatsiyalar sonini beradi (`GROUP BY` uchun), tenglik shartlari bahosiga ta'sir qilmaydi. Shuning uchun filtr bahosi 13 da qoldi.
    - `dependencies` zip city ni aniqlashini saqlaydi va AND tenglik bahosini 250 ga yaqinlashtiradi. `mcv` esa qiymat juftliklarini saqlaydi va mos kelmaydigan kombinatsiyalarga ham, tengsizlikka ham mos.
    - `CREATE STATISTICS` faqat katalog yozuvi yaratadi: ma'lumotni `ANALYZE` to'ldiradi, shuning uchun `analyze places` majburiy.
    - Faqat kerakli ustun juftlari uchun yarating: har obyekt `ANALYZE` va rejalash vaqtini oshiradi.
  checklist:
    - "city va zip uchun yangi statistika obyekti yaratilgan (places_nd o'chirilmagan)"
    - "obyekt dependencies yoki mcv turini o'z ichiga oladi"
    - "ANALYZE qayta ishga tushirilgan"
    - "filtr bahosi 250 ga yaqin, group by bahosi 80 ga yaqin"
---

## Muammo

`WHERE city = 'c3' AND zip = 1012` uchun reja `rows=13` dedi, haqiqatda 250 qator chiqdi. Har ustunning statistikasi aniq, `ANALYZE` yaqinda o'tgan. Lekin 13 va 250 orasida 20 baravar farq bor. Oldingi darsda sababini ko'rdik: planner shartlarni mustaqil deb ko'paytiradi, `zip` esa `city` ni to'liq aniqlaydi, ya'ni ikkinchi shart birinchisini toraytirmaydi.

Kam baholash faqat chiroyli raqamlar emas. Baho 13 bo'lsa planner "juda kam qator" deb nested loop va indeks skanini tanlaydi (57-dars); haqiqatda 250 qator chiqsa, ichki tomon 250 marta bajariladi. Bir jadvaldagi xato join'larda yuqoriga uzatiladi va ko'payadi (54-dars), shuning uchun bog'liq ustunlardagi xato ko'p qatlamli so'rovda katta yomon rejaga aylanishi mumkin.

Oddiy statistika har ustunni alohida tasvirlaydi va ustunlar orasidagi bog'lanishni saqlay olmaydi. Qaror: qaysi ustunlar birga ishlatilishini planner o'zi bilmaydi, biz aytishimiz kerak. Buning uchun `CREATE STATISTICS` bor. Bu dars uning to'rt turi, ularning cheklovlari va narxini ko'rsatadi.

## Asosiy g'oya

### Statistika obyekti nima

Extended statistics obyekti (statistics object) ustunlar guruhi yoki ifodalar uchun qo'shimcha statistika yig'ishni so'raydigan katalog yozuvi:

`CREATE STATISTICS nom (tur, ...) ON ustun1, ustun2 FROM jadval`

Bu buyruq faqat yozuv yaratadi: `pg_statistic_ext` katalogiga qo'shadi. Ma'lumotni `ANALYZE` yig'adi, qo'lda yoki autovacuum orqali, va natijani `pg_statistic_ext_data` ga yozadi. O'qish uchun qulay shakl `pg_stats_ext` view'si. `ANALYZE` extended statistika uchun ham xuddi shu tanlamadan foydalanadi, shuning uchun target oshirilsa ular ham aniqlashadi (obyektning o'z targetini `ALTER STATISTICS ... SET STATISTICS` o'zgartiradi).

Obyektda eng ko'pi bilan 8 ta ustun yoki ifoda bo'lishi mumkin. Turlar ro'yxati berilmasa hamma turlar (`ndistinct`, `dependencies`, `mcv`) yoqiladi; ifodalar bo'lsa, ifoda statistikasi avtomatik qo'shiladi.

### Dependencies: funksional bog'lanish

`b` ustuni `a` ga funksional bog'liq, agar `a` qiymati `b` ni aniqlasa. `dependencies` turi shu bog'lanishning darajasini (0 dan 1 gacha) saqlaydi. Planner `a = ... AND b = ...` ni ko'rganda, bog'liq ustunning selectivity'sini darajaga qarab tuzatadi va kam baholamaydi. `zip` `city` ni to'liq aniqlasa daraja 1.

Hisob formulasi oddiy (`src/backend/statistics/README.dependencies`): agar `a` `b` ni `d` darajada aniqlasa, `P(a, b) = P(a) * (d + (1 - d) * P(b))`. Bizning misolda `a` = `zip` (selectivity 1/80 = 0.0125), `b` = `city`, daraja 1: 0.0125 * (1 + 0) = 0.0125, ya'ni 20000 * 0.0125 = 250. Daraja 0 bo'lsa formula oddiy ko'paytmaga qaytadi. Daraja ANALYZE tanlamasidagi qatorlarning qancha ulushi bog'lanishga mos kelishini bildiradi: hamma `zip` guruhida bitta `city` bo'lsa 1.

Cheklov: dependencies faqat ustunni o'zgarmas bilan solishtiruvchi oddiy tenglik shartlari va o'zgarmasli `IN` uchun qo'llanadi. Ikki ustunni solishtirish, ifoda bilan tenglik, range, `LIKE` uchun ishlamaydi. Ikkinchi cheklov: planner shartlarni mos deb hisoblaydi. `city = 'c3' AND zip = 1040` kabi mos kelmaydigan kombinatsiyada to'g'ri javob nol bo'ladi, lekin dependencies buni bilmaydi.

### Ndistinct: guruhlar soni

Bir ustunning noyob qiymatlar soni `GROUP BY a, b` uchun yetmaydi: planner ularni mustaqil deb ko'paytirib, guruhlar sonini oshirib yuboradi. `ndistinct` turi ustunlar birlashmasining noyob kombinatsiyalar sonini saqlaydi. Natija `HashAggregate` va `DISTINCT` bahosiga, shuningdek keyingi join'larga ta'sir qiladi.

### MCV: kombinatsiyalar ro'yxati

`mcv` turi ustun guruhining eng ko'p uchraydigan qiymat kombinatsiyalarini va ularning chastotalarini saqlaydi, ya'ni ustun MCV'sining ko'p ustunli varianti. U tenglik va tengsizlik shartlarini, AND, OR va NOT ni qo'llaydi (`src/backend/statistics/README`). Ro'yxatda kombinatsiya bo'lmasa, planner uning uchun yuqori chegarani biladi, shuning uchun mos kelmaydigan kombinatsiyaga ham yaxshi baho beradi. Har yozuvda ikki son bor: `frequency` (kombinatsiyaning haqiqiy chastotasi) va `base_frequency` (ustunlarning alohida chastotalarini ko'paytirganda chiqadigan, ya'ni mustaqillik farazi bergan chastota). Ikkalasi qanchalik farq qilsa, oddiy statistika shunchalik xato qiladi. Narxi: u qiymatlarni o'zini saqlaydi, shu sababli `dependencies` va `ndistinct` dan kattaroq. Ro'yxat uzunligi target bilan cheklangan (default 100 yozuv), shuning uchun juda ko'p kombinatsiyali ustunlarda ro'yxatga faqat eng ko'p uchraydiganlari kiradi, qolganlari uchun planner ro'yxatdan tashqari qolgan ulushdan baho oladi. Hajmni obyektning o'z targeti boshqaradi.

### Ifoda statistikasi

Oddiy statistika `abs(amount - 500)` kabi ifoda qiymatlarini tasvirlamaydi, shuning uchun 54-darsdagi default'lar ishlaydi. `CREATE STATISTICS ... ON (ifoda) FROM ...` shu ifoda qiymatlari uchun alohida MCV va histogram yig'adi. Bu yangi indeks yaratmasdan statistikani beradi.

## Chuqurroq: qaysi turni qachon tanlash

| Muammo | Tur | Misol |
|---|---|---|
| WHERE da bog'liq ustunlar, tenglik | `dependencies` yoki `mcv` | `city = 'c3' AND zip = 1012` |
| WHERE da range, OR yoki mos kelmaydigan kombinatsiya | `mcv` | `city = 'c3' AND zip < 1014` |
| GROUP BY, DISTINCT guruhlar soni | `ndistinct` | `GROUP BY city, zip` |
| Ifoda ustida shart | ifoda statistikasi | `abs(amount - 500) < 10` |

Tanlashda qoida: (1) xato qaysi so'rov shaklidan kelganini aniqlang, (2) eng arzon mos turni oling. `dependencies` va `ndistinct` kichik: ular raqamlar xolos. `mcv` esa qiymatlarni saqlaydi va ko'proq joy talab qiladi. Hamma turni birdaniga yoqish ham mumkin, lekin faqat haqiqatan bog'liq ustunlar uchun.

Extended statistics oddiy ustun statistikasini almashtirmaydi, uni to'ldiradi. Bitta ustun uchun shart bo'lsa planner avvalgidek `pg_stats` ni ishlatadi; faqat bir nechta shart bir jadval ustida AND yoki OR bilan birlashganda, mos obyekt bo'lsa, birlashgan selectivity shu obyektdan olinadi. Bir nechta obyekt mos kelsa, planner eng ko'p shartni qoplaydiganini tanlaydi, qolgan shartlar esa oddiy yo'l bilan ko'paytiriladi. Shuning uchun yaxshi obyekt so'rovdagi hamma bog'liq ustunlarni o'z ichiga olishi kerak: (`city`, `zip`) obyekti (`city`, `zip`, `note`) so'rovi uchun `note` sharti mustaqil deb qolishini bildiradi.

Statistika obyekti bir jadvaldagi ustunlar bilan cheklangan: join'dagi ikki jadvalning ustunlarini bog'lay olmaydi. Extended statistics obyekti `ANALYZE` ga qo'shimcha vaqt qo'shadi va rejalashda ham ko'riladi: hujjat dependencies, ndistinct va mcv'ni faqat shart yoki guruhlashda birga uchraydigan va xato baho yomon rejaga olib kelayotgan ustunlar uchun yaratishni maslahat beradi.

## Misol: bog'liq ustunlar uchun statistikani sinaymiz

`places` jadvali: 20000 qator, 20 shahar va 80 zip. Har shaharga 4 ta zip to'g'ri keladi, shuning uchun `zip` `city` ni to'liq aniqlaydi. Avval statistikasiz baho, keyin `dependencies`:

```pg run
create table places (id int primary key, city text not null, zip int not null, note text);
insert into places
select g, 'c' || ((g % 80) / 4), g % 80 + 1000, 'n' || (g % 7)
from generate_series(1, 20000) g;
analyze places;

select attname, n_distinct from pg_stats
where tablename = 'places' and attname in ('city', 'zip') order by attname;

explain select * from places where city = 'c3' and zip = 1012;
select count(*) as real_rows from places where city = 'c3' and zip = 1012;

create statistics places_dep (dependencies) on city, zip from places;
analyze places;

select dependencies from pg_stats_ext where statistics_name = 'places_dep';

explain select * from places where city = 'c3' and zip = 1012;
explain select * from places where city = 'c3' and zip = 1040;
select count(*) as real_rows_1040 from places where city = 'c3' and zip = 1040;
explain select * from places where city = 'c3' and zip < 1014;
select count(*) as real_rows_range from places where city = 'c3' and zip < 1014;
```

```text
 attname | n_distinct
---------+------------
 city    | 20
 zip     | 80
(2 rows)

Seq Scan on places  (cost=0.00..409.00 rows=13 width=14)
  Filter: ((city = 'c3'::text) AND (zip = 1012))

 real_rows
-----------
 250
(1 row)

 dependencies
------------------------------------------------------------
 [{"attributes": [3], "dependency": 2, "degree": 1.000000}]
(1 row)

Seq Scan on places  (cost=0.00..409.00 rows=250 width=14)
  Filter: ((city = 'c3'::text) AND (zip = 1012))

Seq Scan on places  (cost=0.00..409.00 rows=250 width=14)
  Filter: ((city = 'c3'::text) AND (zip = 1040))

 real_rows_1040
----------------
 0
(1 row)

Seq Scan on places  (cost=0.00..409.00 rows=175 width=14)
  Filter: ((zip < 1014) AND (city = 'c3'::text))

 real_rows_range
-----------------
 500
(1 row)
```

Birinchi baho 13: 20000 * (1/20) * (1/80) = 12.5. Haqiqatda 250. `dependencies` yaratib `ANALYZE` qilgach baho 250 ga to'g'rilandi: `pg_stats_ext.dependencies` da bog'lanish (`zip` dan `city` ga) daraja 1.0 bilan ko'rinadi. Lekin ikki cheklov ham ko'rinadi. `zip = 1040` boshqa shaharniki, haqiqiy natija 0, baho esa yana 250: dependencies shartlarni mos deb olgan. `zip < 1014` range sharti uchun baho 175, haqiqatda 500: dependencies range'ga qo'llanmaydi.

Endi `GROUP BY`. Bu yerda `ndistinct` ishlaydi:

```pg run
create table places (id int primary key, city text not null, zip int not null, note text);
insert into places
select g, 'c' || ((g % 80) / 4), g % 80 + 1000, 'n' || (g % 7)
from generate_series(1, 20000) g;
analyze places;

explain select city, zip from places group by city, zip;
select count(*) as real_groups from (select distinct city, zip from places) q;

create statistics places_nd (ndistinct) on city, zip from places;
analyze places;

select n_distinct from pg_stats_ext where statistics_name = 'places_nd';
explain select city, zip from places group by city, zip;
explain select * from places where city = 'c3' and zip = 1012;
```

```text
HashAggregate  (cost=409.00..425.00 rows=1600 width=7)
  Group Key: city, zip
  ->  Seq Scan on places  (cost=0.00..309.00 rows=20000 width=7)

 real_groups
-------------
 80
(1 row)

 n_distinct
-------------------------------------------
 [{"attributes": [2, 3], "ndistinct": 80}]
(1 row)

HashAggregate  (cost=409.00..409.80 rows=80 width=7)
  Group Key: city, zip
  ->  Seq Scan on places  (cost=0.00..309.00 rows=20000 width=7)

Seq Scan on places  (cost=0.00..409.00 rows=13 width=14)
  Filter: ((city = 'c3'::text) AND (zip = 1012))
```

Statistikasiz planner guruhlar sonini 20 * 80 = 1600 deb baholadi, haqiqatda 80. `ndistinct` obyektidan keyin `rows=80`. Lekin filtr bahosi o'zgarmadi (13): ndistinct tenglik shartlari bahosiga ta'sir qilmaydi, u faqat guruhlar soni uchun.

Uchinchisi `mcv`:

```pg run
create table places (id int primary key, city text not null, zip int not null, note text);
insert into places
select g, 'c' || ((g % 80) / 4), g % 80 + 1000, 'n' || (g % 7)
from generate_series(1, 20000) g;
create statistics places_mcv (mcv) on city, zip from places;
analyze places;

select m.index, m.values, m.frequency, m.base_frequency
from pg_statistic_ext e
  join pg_statistic_ext_data d on d.stxoid = e.oid,
  pg_mcv_list_items(d.stxdmcv) m
where e.stxname = 'places_mcv'
order by m.index limit 3;

explain select * from places where city = 'c3' and zip = 1012;
explain select * from places where city = 'c3' and zip = 1040;
explain select * from places where city = 'c3' and zip < 1014;
```

```text
 index | values    | frequency | base_frequency
-------+-----------+-----------+-----------------------
 0     | {c0,1000} | 0.0125    | 0.0006250000000000001
 1     | {c0,1001} | 0.0125    | 0.0006250000000000001
 2     | {c0,1002} | 0.0125    | 0.0006250000000000001
(3 rows)

Seq Scan on places  (cost=0.00..409.00 rows=250 width=14)
  Filter: ((city = 'c3'::text) AND (zip = 1012))

Seq Scan on places  (cost=0.00..409.00 rows=1 width=14)
  Filter: ((city = 'c3'::text) AND (zip = 1040))

Seq Scan on places  (cost=0.00..409.00 rows=500 width=14)
  Filter: ((zip < 1014) AND (city = 'c3'::text))
```

MCV ro'yxatidagi har qatorda qiymatlar juftligi, haqiqiy chastota (`frequency`, 80 kombinatsiya, har biri 1/80 = 0.0125) va asosiy chastota (`base_frequency`): shu juftlik ustun statistikalaridan mustaqil deb hisoblanganda chiqadigan chastota (1/20 * 1/80 = 0.000625). Farq 20 baravar, bahoning xatosi aynan shu. `mcv` bilan uchala so'rov ham to'g'ri: 250, mos kelmaydigan kombinatsiya uchun 1 (ro'yxatda bo'lmagan juftlik uchun kam baho) va range uchun 500.

To'rtinchisi: ifoda statistikasi.

```pg run
create table stock (id int primary key, amount int not null);
insert into stock select g, (g * 37) % 1000 from generate_series(1, 20000) g;
analyze stock;

explain select * from stock where abs(amount - 500) < 10;
select count(*) as real_rows from stock where abs(amount - 500) < 10;

create statistics stock_abs on (abs(amount - 500)) from stock;
analyze stock;

explain select * from stock where abs(amount - 500) < 10;
select expr, n_distinct from pg_stats_ext_exprs where statistics_name = 'stock_abs';
```

```text
Seq Scan on stock  (cost=0.00..439.00 rows=6667 width=8)
  Filter: (abs((amount - 500)) < 10)

 real_rows
-----------
 380
(1 row)

Seq Scan on stock  (cost=0.00..439.00 rows=372 width=8)
  Filter: (abs((amount - 500)) < 10)

 expr                | n_distinct
---------------------+------------
 abs((amount - 500)) | 501
(1 row)
```

Statistikasiz baho 6667: default 1/3 (54-dars). Ifoda statistikasidan keyin 372, haqiqatda 380. `pg_stats_ext_exprs` ifoda uchun ustun statistikasidagi kabi `n_distinct`, MCV va histogram ko'rsatadi.

### Mashq: bog'liq ustunlar uchun statistika obyekti

Starter `places` jadvalida faqat `ndistinct` obyektini yaratadi. `GROUP BY` bahosi to'g'ri, lekin tenglik sharti bahosi hamon 13. Vazifa: `city` va `zip` uchun tenglik bahosini tuzatadigan yana bitta obyekt qo'shing.

```pg run
create table places (id int primary key, city text not null, zip int not null, note text);
insert into places
select g, 'c' || ((g % 80) / 4), g % 80 + 1000, 'n' || (g % 7)
from generate_series(1, 20000) g;

create statistics places_nd (ndistinct) on city, zip from places;
analyze places;

create function estimate_rows(q text) returns numeric
language plpgsql as $$
declare
  j json;
begin
  execute 'explain (format json) ' || q into j;
  return (j->0->'Plan'->>'Plan Rows')::numeric;
end $$;

select estimate_rows('select * from places where city = ''c3'' and zip = 1012') as filter_rows,
       estimate_rows('select city, zip from places group by city, zip') as group_rows;
```

```pg test
select 'places_nd obyekti saqlangan' as test,
       exists (select 1 from pg_statistic_ext where stxname = 'places_nd') as ok;
select 'city va zip uchun dependencies yoki mcv obyekti bor' as test,
       exists (select 1 from pg_statistic_ext
               where stxrelid = 'places'::regclass and (stxkind @> array['f']::"char"[] or stxkind @> array['m']::"char"[])) as ok;
select 'filtr bahosi haqiqiyga yaqin (250)' as test,
       estimate_rows('select * from places where city = ''c3'' and zip = 1012') between 200 and 300 as ok;
select 'group by bahosi 80 ga yaqin' as test,
       estimate_rows('select city, zip from places group by city, zip') between 70 and 90 as ok;
select 'ANALYZE dan keyin extended ma''lumot yig''ilgan' as test,
       (select count(*) from pg_statistic_ext_data d join pg_statistic_ext e on e.oid = d.stxoid
        where e.stxrelid = 'places'::regclass and (d.stxddependencies is not null or d.stxdmcv is not null)) >= 1 as ok;
```

## Qachon qo'llamaslik kerak

- Hamma ustun juftlari uchun obyekt yaratmang. Har obyekt `ANALYZE` va rejalash vaqtini oshiradi, ko'p kombinatsiyalar esa foydasiz. Avval xato baho yomon rejaga olib kelayotganini ko'rsating, keyin yarating.
- Mustaqil ustunlar uchun foyda yo'q. `status` va `created_at` bog'liq bo'lmasa, mustaqillik farazi to'g'ri va qo'shimcha statistika faqat narx.
- Dependencies shartlar mos kelmasligi mumkin bo'lgan holatda xavfli: nol natijali so'rovlar uchun baho katta bo'ladi. Bunday ilovada `mcv` mosroq.
- Statistika bir jadvalning ustunlarini bog'laydi. Join'dagi ikki jadval ustunlari orasidagi bog'liqlikni hal qilmaydi.
- Statistika obyekti rejani o'zi tuzatmaydi. Baho to'g'ri bo'lib ham plan yomon bo'lishi mumkin (cost parametrlari, indeks yo'qligi).

## Production'da

- `\dX` (psql) yoki `pg_statistic_ext` va `pg_stats_ext` orqali mavjud obyektlarni, turlarini (`stxkind`) va oxirgi yig'ilgan ma'lumotni ko'ring. Obyekt yaratilib `ANALYZE` qilinmagan bo'lsa, ma'lumot yo'q va foyda ham yo'q.
- Yangi obyektdan keyin `ANALYZE jadval` ni qo'lda chaqiring va muammoli so'rovning `EXPLAIN` bahosini qayta tekshiring. Bahoni oldin va keyin qayd qiling.
- Ustun guruhlarini topish: `EXPLAIN (ANALYZE)` da baho 10 baravar va undan ko'p xato bo'lgan tugunlar, ularning `Filter` dagi AND bilan bog'langan shartlari. Odatda manzil (`city`, `zip`, `region`), kategoriya va ostkategoriya, `tenant_id` va unga bog'liq ustun juftlari.
- Katta jadvalda mcv statistikasi `pg_statistic_ext_data` da joy oladi: kerak bo'lsa `ALTER STATISTICS ... SET STATISTICS` bilan obyektning o'z targetini boshqaring.
- Bitta obyekt uchun qaror shabloni: muammoli so'rov, kutilgan va haqiqiy `rows`, tanlangan tur va sababi, yaratilgan sana. Obyekt yillar o'tib kerak bo'lmay qolishi mumkin (ma'lumot taqsimoti o'zgargan), shuning uchun bunday yozuv keyinroq ortiqcha obyektlarni xavfsiz o'chirishga yordam beradi. Keraksiz obyekt `DROP STATISTICS nom` bilan o'chiriladi.
- Dump va restore'da statistika obyektlari saqlanadi (ta'rifi), lekin qiymatlarni qayta yig'ish uchun `ANALYZE` kerak.

## Xulosa

- Planner ustunlarni mustaqil deb ko'paytiradi; bog'liq ustunlarda bu kam baholashga olib keladi va `CREATE STATISTICS` bu bilimni planner'ga beradi.
- `CREATE STATISTICS` faqat katalog yozuvi yaratadi, ma'lumotni `ANALYZE` yig'adi (`pg_stats_ext` orqali ko'riladi).
- `dependencies` oddiy tenglik va `IN` uchun; `ndistinct` `GROUP BY` va `DISTINCT` guruhlari soni uchun; `mcv` tenglik, tengsizlik, AND, OR uchun va mos kelmaydigan kombinatsiyalarni biladi; ifoda statistikasi ifoda ustidagi shartlar uchun.
- Faqat haqiqatan bog'liq va birga ishlatiladigan ustunlar uchun yarating: har obyekt `ANALYZE` va rejalash vaqtini oshiradi.
- Statistika bahoni yaxshilaydi, rejani emas: keyingi darslarda shu baho asosida planner qaysi skan va join'ni tanlashini ko'ramiz (56 va 57-darslar).
