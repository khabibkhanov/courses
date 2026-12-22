---
n: 62
slug: plan-cache
title: "Prepared statement va plan cache: generic va custom plan"
summary: "PREPARE bilan so'rov bir marta parse qilinadi va reja keshlanadi. Parametrli prepared statement ikki xil reja bilan ishlay oladi: custom plan har chaqiriq uchun aniq parametr qiymatlari bilan tuziladi, generic plan esa qiymatga bog'liq emas va qayta ishlatiladi. Default (plan_cache_mode = auto) birinchi 5 ta bajarish custom plan bilan, keyin generic plan narxi custom'larning o'rtacha narxi (rejalash narxi bilan) dan past bo'lsa generic'ga o'tadi. Skew'li ma'lumotda bu yomon rejaga olib kelishi mumkin; force_custom_plan va force_generic_plan buni bekor qiladi. DDL yoki statistika o'zgarishi rejani bekor qiladi. Laboratoriyada EXPLAIN EXECUTE, pg_prepared_statements (generic_plans, custom_plans) va EXPLAIN (GENERIC_PLAN) bilan o'tish nuqtasi ko'rsatiladi."
duration: 55
sources:
  - id: pg-prepare
    note: "PREPARE hujjati, Notes bo'limi: generic va custom plan farqi, birinchi besh bajarish custom plan bilan, keyin generic narxi o'rtacha custom narxi bilan solishtiriladi, DDL va statistika o'zgarganda qayta rejalash, search_path o'zgarsa qayta parse, pg_prepared_statements view'i, EXPLAIN EXECUTE'da generic plan $n belgilar bilan ko'rinadi"
  - id: pg-query-config
    note: "Query Planning bo'limi: plan_cache_mode (auto, force_custom_plan, force_generic_plan; sozlama keshlangan reja bajarilayotganda hisobga olinadi, tayyorlanayotganda emas)"
  - id: rogov
    note: "Kitobning prepared statement va plan cache haqidagi qismlari fon sifatida; bu darsdagi har bir fakt PostgreSQL 19 hujjati, plancache.c (choose_custom_plan, cached_plan_cost) manba kodi va laboratoriya natijasi bilan qayta tekshirilgan"
quiz:
  - q: "Prepared statement parametrli, plan_cache_mode = auto. Birinchi besh bajarishda qaysi reja ishlatiladi va keyin nima bo'ladi?"
    options:
      - "Birinchi bajarishdan boshlab generic plan tuziladi va sessiya oxirigacha o'zgarmay qoladi"
      - "Besh marta custom plan, keyin generic plan narxi o'rtacha custom narx bilan solishtiriladi"
      - "Hamma bajarishda custom plan tuziladi, generic plan faqat force_generic_plan qo'yilganda ishlatiladi"
      - "Birinchi besh bajarishda generic plan, keyin uning o'rtacha vaqti custom plan bilan solishtiriladi"
    answer: 1
    explain: "plancache.c choose_custom_plan: num_custom_plans < 5 bo'lsa custom plan. Beshtadan keyin generic plan narxi o'rtacha custom narx (rejalash charge'i bilan) bilan solishtiriladi; generic arzon bo'lsa false (generic) qaytadi. Birinchi generic plan qurilgunga qadar generic narx -1 hisoblanadi va generic tanlanadi."
  - q: "orders.customer_id bo'yicha 1 mijozga qatorlarning 90 foizi tegishli. PREPARE qilingan so'rov 5 marta oddiy mijozlar bilan, 6-marta mijoz 1 bilan chaqirildi va sekin ishladi. Eng ehtimoliy sabab?"
    options:
      - "Statistika eskirgan: autovacuum ishlamagani uchun mijoz 1 ulushi noma'lum"
      - "Indeks buzilgan: mijoz 1 qatorlarini o'qish uchun REINDEX qilish kerak"
      - "Generic plan tanlangan: mijoz 1 uchun custom plan Seq Scan bo'lardi"
      - "Birinchi mijoz uchun tuzilgan custom plan qayta ishlatilgan"
    answer: 2
    explain: "Birinchi beshta custom plan arzon (indeks) edi, o'rtacha narx past, generic plan (o'rtacha qiymat bo'yicha indeks) shundan arzon chiqdi va tanlandi. Generic plan skew'li qiymatni bilmaydi. Yechim: plan_cache_mode = force_custom_plan, yoki so'rovni ikki xil (alohida prepared statement) qilish."
  - q: "force_custom_plan o'rnatilgan. Bu tanlov qachon hisobga olinadi?"
    options:
      - "PREPARE paytida: sozlama keyin o'zgarsa ham o'sha statement eski tanlovda qoladi"
      - "Sessiya boshida: sozlamani sessiya davomida SET bilan o'zgartirish ta'sirsiz"
      - "Server restartida: qiymat postgresql.conf dan bir marta o'qilib, o'zgarmaydi"
      - "Keshlangan reja bajarilayotganda, ya'ni PREPARE'dan keyingi SET ham ta'sir qiladi"
    answer: 3
    explain: "Hujjat: bu sozlama keshlangan reja bajarilayotganda hisobga olinadi, tayyorlanayotganda emas. Shu sababli SET, ALTER ROLE ... SET yoki ALTER DATABASE ... SET bilan o'zgartirish mavjud prepared statement'larga ham ta'sir qiladi."
  - q: "Prepared statement ishlayotgan paytda jadvalda indeks DROP qilindi. Nima bo'ladi?"
    options:
      - "Statement keyingi EXECUTE'da xato bilan yiqiladi, uni qayta PREPARE qilish kerak bo'ladi"
      - "Keshlangan reja bekor bo'ladi va keyingi bajarishda statement indekssiz qayta rejalanadi"
      - "Eski reja ishlatilaveradi: DROP INDEX statement deallocate bo'lguncha indeksni saqlab turadi"
      - "Statement serverdan avtomatik o'chiriladi va EXECUTE uni topilmadi deb xabar beradi"
    answer: 1
    explain: "Hujjat: DDL o'zgarishi yoki statistika yangilanishi statement ishlatilishidan oldin qayta tahlil va qayta rejalashni majburlaydi. Natija: statement ishlayveradi, reja yangilanadi. Faqat semantik jihatdan farqli holatlarda (masalan search_path) xato yoki boshqa jadval ko'rinishi mumkin."
  - q: "EXPLAIN EXECUTE natijasida filtr 'customer_id = $1' ko'rinishida chiqdi. Bu nimani bildiradi?"
    options:
      - "Generic plan ishlatilmoqda: parametr qiymati rejaga qo'yilmagan holda"
      - "So'rov xato parse qilingan: parametr o'rniga hech narsa bog'lanmagan"
      - "Custom plan ishlatilmoqda: qiymat $1 orqali ijro paytida olinadi"
      - "Parametr o'rniga NULL berilgan: EXPLAIN bunda $1 belgisini qoldiradi"
    answer: 0
    explain: "Hujjat: generic plan EXPLAIN'da $n parametr belgilarini, custom plan esa berilgan qiymatlar o'rniga qo'yilgan holda ko'rsatadi. Shu usul bilan sessiyada qaysi rejadan foydalanilayotganini bilsa bo'ladi."
  - q: "PL/pgSQL funksiya ichida `SELECT ... WHERE customer_id = p_id` so'rovi bor. Funksiya bir sessiyada ko'p chaqiriladi. Nima haqiqat?"
    options:
      - "So'rov birinchi bajarilganda prepared statement bo'ladi va custom/generic qoidalari amal qiladi"
      - "PL/pgSQL har chaqiriqda so'rov matnini qayta parse qilib, p_id qiymati bilan qayta rejalaydi"
      - "PL/pgSQL CREATE FUNCTION paytida bitta generic plan tuzib, uni hamma sessiyalarga ulashadi"
      - "Faqat EXECUTE bilan yozilgan dinamik so'rov keshlanadi, oddiy SELECT esa har safar rejalanadi"
    answer: 0
    explain: "plpgsql hujjati: har bir SQL buyrug'i birinchi bajarilganda SPI orqali prepared statement qilinadi va keyingi chaqiriqlarda qayta ishlatiladi; SPI generic plan tuzishni ko'rib chiqadi. Dinamik EXECUTE esa har safar rejalanadi."
task:
  title: "Skew'li ma'lumotda generic plan'ni to'xtating"
  prompt: |
    Starter `orders` jadvalini (mijoz 1 ga qatorlarning katta qismi tegishli), `plan_json(text)` yordamchisini va `by_customer(int)` prepared statement'ini yaratadi. Statement oddiy mijozlar bilan besh marta, keyin mijoz 1 bilan bir marta chaqiriladi. Natijada `EXPLAIN EXECUTE by_customer(1)` generic plan (`customer_id = $1`, indeks bo'yicha) ko'rsatadi, holbuki mijoz 1 uchun Seq Scan to'g'ri.

    Sessiyada shunday sozlang: `by_customer(1)` uchun reja `Seq Scan` bo'lsin va `by_customer(1500)` uchun indeks ishlatilsin, `by_customer` statement'ini o'chirmasdan va qayta tayyorlamasdan.
  lang: sql
  starter: |
    create table orders (id int primary key, customer_id int not null, total numeric(10,2));
    insert into orders select g, case when g <= 20000 then 1 else 2 + g % 2000 end, g % 500
    from generate_series(1, 30000) g;
    create index on orders (customer_id);
    analyze orders;

    create function plan_json(q text) returns text language plpgsql as $$
    declare r text;
    begin
      execute 'explain (format json) ' || q into r;
      return r;
    end $$;

    prepare by_customer (int) as
      select count(*), sum(total) from orders where customer_id = $1;

    execute by_customer(1500);
    execute by_customer(1501);
    execute by_customer(1502);
    execute by_customer(1503);
    execute by_customer(1504);
    execute by_customer(1);

    -- bu yerda sozlamani to'g'rilang:

    select name, generic_plans, custom_plans from pg_prepared_statements;
  solution: |
    create table orders (id int primary key, customer_id int not null, total numeric(10,2));
    insert into orders select g, case when g <= 20000 then 1 else 2 + g % 2000 end, g % 500
    from generate_series(1, 30000) g;
    create index on orders (customer_id);
    analyze orders;

    create function plan_json(q text) returns text language plpgsql as $$
    declare r text;
    begin
      execute 'explain (format json) ' || q into r;
      return r;
    end $$;

    prepare by_customer (int) as
      select count(*), sum(total) from orders where customer_id = $1;

    execute by_customer(1500);
    execute by_customer(1501);
    execute by_customer(1502);
    execute by_customer(1503);
    execute by_customer(1504);
    execute by_customer(1);

    set plan_cache_mode = force_custom_plan;

    select name, generic_plans, custom_plans from pg_prepared_statements;
  solutionNotes: |
    - Birinchi besh bajarish custom plan bilan o'tadi va ularning narxi past (indeks). Oltinchi bajarishda planner generic plan tuzadi: uning narxi o'rtacha custom narxdan arzon chiqadi va tanlanadi. Generic plan parametr qiymatini bilmaydi, shuning uchun skew'li mijoz 1 uchun ham indeks bo'yicha ketadi.
    - `SET plan_cache_mode = force_custom_plan` har bajarishda statement'ni aniq parametr bilan qayta rejalashni majburlaydi: mijoz 1 uchun `Seq Scan`, mijoz 1500 uchun indeks.
    - Sozlama keshlangan reja bajarilayotganda hisobga olinadi, tayyorlanayotganda emas, shuning uchun statement'ni qayta tayyorlash shart emas.
    - Narx: har bajarishda rejalash qiladi. Qisqa va tez-tez chaqiriladigan so'rovlarda bu CPU yuklamasini oshiradi. Doimiy yechim sifatida `ALTER ROLE ... SET plan_cache_mode` yoki ilova darajasida alohida so'rovlarni ko'rib chiqing.
    - Sessiya sozlamasi faqat shu sessiya uchun ishlaydi. Pool'dagi ulanishlarda sozlamani qaytarishni unutmang.
  checklist:
    - "plan_cache_mode force_custom_plan"
    - "by_customer(1) uchun reja Seq Scan"
    - "by_customer(1500) uchun reja indeksdan foydalanadi"
    - "by_customer prepared statement'i hali mavjud"
---

## Muammo

Bir xil so'rov, ikki xil mijoz. `SELECT count(*) FROM orders WHERE customer_id = $1`: mijoz 1500 uchun 5 millisekund, mijoz 1 uchun, unga qatorlarning 90 foizi tegishli, bir soniya. psql'da ikkalasini qo'lda yozsangiz hammasi to'g'ri: mijoz 1 uchun `Seq Scan`, mijoz 1500 uchun indeks. Lekin ilovada bu so'rov prepared statement orqali ketadi va bir payt mijoz 1 uchun ham indeks bo'yicha reja chiqa boshlaydi, yoki aksincha, sekin so'rov oldingi kunlarda tez edi. Reja o'zgarmagan, statistika ham, indeks ham. O'zgargan narsa: planner endi har chaqiriqda rejalamayapti.

Prepared statement va plan cache tushunchasi ilova drayverlari, ORM'lar va PL/pgSQL orqali deyarli har bir production tizimida ishlaydi, ko'pincha siz buni bilmasdan. Bu dars rejalash qachon takrorlanishini, qachon yo'qligini va bu qaror qanday qabul qilinishini ko'rsatadi. Qaror mexanizmi `plancache.c` da (qoidalar hujjatda yozilgan), laboratoriyada hammasini `EXPLAIN` bilan ko'ramiz.

## Asosiy g'oya

### PREPARE nimani saqlaydi

`PREPARE name (types) AS query` so'rovni parse va analyze qiladi (tahlil natijasi serverda saqlanadi) va `EXECUTE name(values)` har chaqiriqda parse qilishni takrorlamaydi. Rejalash esa alohida masala: parse qilingan so'rov uchun reja ikki xil bo'lishi mumkin.

- Custom plan har chaqiriqda aniq parametr qiymatlari bilan tuziladi. Planner qiymatni biladi, shuning uchun histogramma va most common values (MCV) dan foydalanib aniq selektivlikni baholaydi. Narxi: har bajarishda rejalash vaqti.
- Generic plan qiymatlarga bog'liq emas: parametr `$1` belgisi bo'lib qoladi va planner uni umumiy statistik taxminlar (masalan `n_distinct` bo'yicha o'rtacha) bilan baholaydi. Narxi: har bajarishda rejalash yo'q, lekin reja qiymatga moslashmaydi.

`EXPLAIN EXECUTE` da farq ko'rinadi: custom plan'da qiymat rejaga qo'yilgan (`customer_id = 1500`), generic plan'da `$1` qoladi. Bu qiymatni bilish uchun eng oddiy usul.

Parametrsiz so'rovda bu savol yo'q: generic plan doim ishlatiladi (qiymatga bog'liq narsa yo'q). Shuning uchun gap faqat parametrli statement'lar haqida.

### Default qoida: besh custom plan, keyin narx taqqoslash

`plan_cache_mode = auto` (default) bo'lganda hujjat qoidani aytadi: birinchi besh bajarish custom plan bilan, ularning o'rtacha narxi hisoblanadi. Keyin generic plan tuziladi va uning narxi bilan o'rtacha custom narx solishtiriladi: generic plan "o'rtacha custom plan'dan shunchalik qimmat emaski, qayta rejalash afzal bo'lsin" bo'lsa, undan foydalaniladi.

Manba kodida bu aniqroq (`choose_custom_plan`): beshta custom'dan keyin `generic_cost < avg_custom_cost` bo'lsa generic tanlanadi. Muhim nozik joy: custom plan narxiga rejalash narxi ham qo'shiladi (`cached_plan_cost` da `include_planner`: `1000 * cpu_operator_cost * (nrelations + 1)`, bunda `nrelations` tayyor reja range table'idagi yozuvlar soni), generic plan narxiga qo'shilmaydi. Shuning uchun generic plan "o'rtacha ijro narxi + qayta rejalash narxi" dan arzon bo'lsagina tanlanadi, bu rejalashga sarflangan harakatni hisobga oladi. Yana bir nozik joy: generic plan qurilmagan paytda uning narxi -1 deb olinadi va planner uni albatta quradi. Generic tanlangach, custom'larning jami narxi yangilanmaydi: o'rtacha qotib qoladi.

Bu qoida "ko'pchilik so'rovlar uchun rejalash vaqtini tejaydi, reja baribir bir xil chiqadi" degan taxminga tayanadi. Skew'li ma'lumotda taxmin buziladi, birinchi besh qiymat odatda oddiy mijozlar bo'lgani uchun o'rtacha custom narx past, generic plan esa "o'rtacha mijoz" uchun indeks tanlaydi. Natijada og'ir mijoz uchun yomon reja.

### plan_cache_mode va qayta rejalash

`plan_cache_mode` uchta qiymatga ega: `auto`, `force_custom_plan`, `force_generic_plan`. Hujjat: sozlama keshlangan reja bajarilayotganda hisobga olinadi, tayyorlanayotganda emas. Ya'ni `PREPARE` dan keyin ham o'zgartirsa bo'ladi. `force_custom_plan` har bajarishda aniq parametr bilan rejalaydi (generic plan'ning bahosi noto'g'ri bo'lganda yechim), `force_generic_plan` esa doim generic plan: rejalash vaqti nolga yaqin, lekin skew'da xavfli.

Keshlangan reja abadiy emas. Hujjat: statement ishlatilishidan oldin unga tegishli ob'ektlarda definitional (DDL) o'zgarish bo'lgan yoki ularning planner statistikasi yangilangan bo'lsa, server qayta tahlil va qayta rejalashni majburlaydi. `search_path` qiymati o'zgarsa statement yangi `search_path` bilan qayta parse qilinadi. Bu qoidalar prepared statement'ni deyarli "so'rovni har safar yuborishga" teng qiladi, faqat tezroq.

## Chuqurroq: kim prepared statement ishlatadi

Prepared statement'lar faqat qo'lda yozilgan `PREPARE` emas. Ilova drayverlari `Parse/Bind/Execute` protokol xabarlari orqali server tomonda tayyorlangan statement ishlatadi; ularning ko'pi bir necha chaqiriqdan keyin avtomatik shunga o'tadi (chegara va sozlamalar drayverga bog'liq, hujjatini tekshiring). ORM'lar va query builder'lar buni drayver orqali ishlatadi. PL/pgSQL esa har bir SQL buyrug'ini birinchi bajarilganda prepared statement sifatida tayyorlaydi (plpgsql hujjatining "Plan Caching" bo'limi): keyingi chaqiriqlarda statement qayta ishlatiladi va SPI generic plan tuzishni ko'rib chiqadi. Dinamik `EXECUTE 'select ...'` esa har safar yangidan rejalanadi.

Ikki oqibat muhim. Birinchisi: bir sessiya ichida ishlaydigan kesh. Reja keshi har backend'ga alohida, ya'ni ulanish pool'ida har backend o'z `custom_plans` hisobiga ega va shu sababli yomon reja ilovaning faqat bir qismida ko'rinishi mumkin (ba'zi ulanishlar hali beshinchi chaqiriqqa yetmagan, ba'zilari generic'ga o'tgan). Ikkinchisi: connection pooler'lar. Transaction pooling rejimida bir klient ketma-ket turli backend'lardan foydalanadi, shuning uchun nomli prepared statement bir backend'da bor, boshqasida yo'q bo'lishi mumkin. Bu vositaga bog'liq (zamonaviy pooler'lar protokol darajasidagi prepared statement'larni qo'llaydi), shuning uchun pooler hujjatini tekshiring.

Generic plan'ni ko'rish uchun `EXPLAIN (GENERIC_PLAN)` bor: u `$1` belgilari bor so'rovni parametr qiymatlarisiz rejalaydi. `ANALYZE` bilan birga ishlatib bo'lmaydi. Bu eski usulning (PREPARE va besh marta bajarish) o'rnini bosadi va "agar generic plan tanlansa, u qanday bo'ladi" savoliga javob beradi.

Muammoli holatlar uchun yechimlar: (1) `plan_cache_mode = force_custom_plan` butun ilova yoki rol uchun (rejalash vaqti oshadi), (2) skew'li so'rovni ikki xil so'rovga bo'lish (masalan, og'ir mijozlar uchun alohida), (3) statistikani yaxshilash (extended statistics, `ALTER TABLE ... SET STATISTICS`), generic plan'ning bahosi to'g'ri bo'lishi uchun. Tanlov so'rovning chastotasiga bog'liq: soniyasiga yuz marta chaqiriladigan oddiy qidiruvda rejalashni takrorlash qimmat, kamdan-kam og'ir so'rovda esa custom plan to'g'ri.

## Misol: beshinchi bajarishdan keyin reja o'zgaradi

Jadval skew'li: 30 000 qatorning 20 000 tasi mijoz 1 ga tegishli, qolgani 2000 mijozga bo'lingan. `by_customer(1)` uchun `Seq Scan` to'g'ri, `by_customer(1500)` uchun indeks. Birinchi blok statement'ni tayyorlaydi va `EXPLAIN EXECUTE` ning o'zi ham bajarish hisoblanishini ko'rsatadi: ikki ta `EXPLAIN` dan keyin `custom_plans` hisobi 2. Keyin uchta oddiy bajarish (jami 5) va oltinchi bajarish: `EXPLAIN EXECUTE by_customer(1)` endi generic plan beradi.

```pg run
create table orders (id int primary key, customer_id int not null, total numeric(10,2));
insert into orders select g, case when g <= 20000 then 1 else 2 + g % 2000 end, g % 500
from generate_series(1, 30000) g;
create index on orders (customer_id);
analyze orders;

prepare by_customer (int) as
  select count(*), sum(total) from orders where customer_id = $1;

explain (costs off) execute by_customer(1);
explain (costs off) execute by_customer(1500);
select name, generic_plans, custom_plans from pg_prepared_statements;

execute by_customer(1500);
execute by_customer(1501);
execute by_customer(1502);
select name, generic_plans, custom_plans from pg_prepared_statements;

explain (costs off) execute by_customer(1);
select name, generic_plans, custom_plans from pg_prepared_statements;
```

```text
Aggregate
  ->  Seq Scan on orders
        Filter: (customer_id = 1)

Aggregate
  ->  Index Scan using orders_customer_id_idx on orders
        Index Cond: (customer_id = 1500)

 name        | generic_plans | custom_plans
-------------+---------------+--------------
 by_customer | 0             | 2
(1 row)

 count | sum
-------+---------
 5     | 2490.00
(1 row)

 count | sum
-------+---------
 5     | 2495.00
(1 row)

 count | sum
-------+------
 5     | 0.00
(1 row)

 name        | generic_plans | custom_plans
-------------+---------------+--------------
 by_customer | 0             | 5
(1 row)

Aggregate
  ->  Index Scan using orders_customer_id_idx on orders
        Index Cond: (customer_id = $1)

 name        | generic_plans | custom_plans
-------------+---------------+--------------
 by_customer | 1             | 5
(1 row)
```

Dastlabki ikki reja custom: mijoz 1 uchun `Seq Scan` (`customer_id = 1`), mijoz 1500 uchun `Index Scan`. `pg_prepared_statements` da `custom_plans = 2`, `generic_plans = 0`. Uchta oddiy `EXECUTE` dan keyin `custom_plans = 5`: custom'larga ajratilgan besh imkon tugadi. Oltinchi bajarishda (`EXPLAIN EXECUTE by_customer(1)`) reja `Index Scan` va `Index Cond: (customer_id = $1)`: generic plan ishlatilmoqda, `generic_plans = 1`. Mijoz 1 uchun bu yomon reja (20 000 qator indeks orqali), lekin generic plan buni bilmaydi.

Ikkinchi blok `plan_cache_mode` va qayta rejalashni ko'rsatadi. Xuddi shu statement bilan avval `force_custom_plan`, keyin `force_generic_plan`. Oxirida `EXPLAIN (GENERIC_PLAN)` generic plan va uning narxini bevosita ko'rsatadi, so'ngra indeksni o'chirib, statement qayta rejalanishini tekshiramiz.

```pg run
create table orders (id int primary key, customer_id int not null, total numeric(10,2));
insert into orders select g, case when g <= 20000 then 1 else 2 + g % 2000 end, g % 500
from generate_series(1, 30000) g;
create index on orders (customer_id);
analyze orders;

prepare by_customer (int) as
  select count(*), sum(total) from orders where customer_id = $1;

set plan_cache_mode = force_custom_plan;
explain execute by_customer(1);
explain execute by_customer(1500);
select name, generic_plans, custom_plans from pg_prepared_statements;

set plan_cache_mode = force_generic_plan;
explain execute by_customer(1);
select name, generic_plans, custom_plans from pg_prepared_statements;

reset plan_cache_mode;
explain (generic_plan) select count(*), sum(total) from orders where customer_id = $1;

drop index orders_customer_id_idx;
explain (costs off) execute by_customer(1500);
```

```text
Aggregate  (cost=638.00..638.01 rows=1 width=40)
  ->  Seq Scan on orders  (cost=0.00..538.00 rows=20000 width=4)
        Filter: (customer_id = 1)

Aggregate  (cost=9.34..9.35 rows=1 width=40)
  ->  Index Scan using orders_customer_id_idx on orders  (cost=0.29..9.31 rows=5 width=4)
        Index Cond: (customer_id = 1500)

 name        | generic_plans | custom_plans
-------------+---------------+--------------
 by_customer | 0             | 2
(1 row)

Aggregate  (cost=11.90..11.91 rows=1 width=40)
  ->  Index Scan using orders_customer_id_idx on orders  (cost=0.29..11.82 rows=15 width=4)
        Index Cond: (customer_id = $1)

 name        | generic_plans | custom_plans
-------------+---------------+--------------
 by_customer | 1             | 2
(1 row)

Aggregate  (cost=11.90..11.91 rows=1 width=40)
  ->  Index Scan using orders_customer_id_idx on orders  (cost=0.29..11.82 rows=15 width=4)
        Index Cond: (customer_id = $1)

Aggregate
  ->  Seq Scan on orders
        Filter: (customer_id = 1500)
```

`force_custom_plan` bilan mijoz 1 narxi yuqori `Seq Scan` bo'ladi, mijoz 1500 esa indeks: har bajarishda reja aniq qiymat bilan tuziladi, hisoblagich `custom_plans` oshadi. `force_generic_plan` bilan mijoz 1 uchun ham generic plan: `$1` belgisi qoladi va `generic_plans` oshadi. `EXPLAIN (GENERIC_PLAN)` generic rejani ko'rsatadi: `rows=15`, ya'ni `$1` uchun statistikadagi o'rtacha qator soni (`n_distinct` bo'yicha), mijoz 1 ning 20 000 qatori e'tiborga olinmagan. Narxi 11.91: bu avvalgi custom plan narxlari bilan solishtirilgan son. Birinchi besh custom'dan bittasi `Seq Scan` (638.01), to'rttasi indeks bo'yicha (10 atrofida), o'rtachasi 135 dan yuqori, generic esa 11.91, shuning uchun u tanlandi. Oxirida indeks `DROP` qilinganda keshlangan reja bekor bo'ladi va keyingi `EXPLAIN EXECUTE` yangidan rejalanadi: statement ishlayveradi, faqat reja indekssiz.

### Mashq: skew'li ma'lumotda generic plan'ni to'xtating

Starter statement'ni besh oddiy mijoz bilan bajaradi va oltinchi marta mijoz 1 bilan: planner generic plan'ga o'tgan. Siz sessiyada sozlama qo'yishingiz kerak, shunda mijoz 1 uchun `Seq Scan`, mijoz 1500 uchun indeks bo'ladi. Statement'ni o'chirmang yoki qayta tayyorlamang.

```pg run
create table orders (id int primary key, customer_id int not null, total numeric(10,2));
insert into orders select g, case when g <= 20000 then 1 else 2 + g % 2000 end, g % 500
from generate_series(1, 30000) g;
create index on orders (customer_id);
analyze orders;

create function plan_json(q text) returns text language plpgsql as $$
declare r text;
begin
  execute 'explain (format json) ' || q into r;
  return r;
end $$;

prepare by_customer (int) as
  select count(*), sum(total) from orders where customer_id = $1;

execute by_customer(1500);
execute by_customer(1501);
execute by_customer(1502);
execute by_customer(1503);
execute by_customer(1504);
execute by_customer(1);

-- bu yerda sozlamani to'g'rilang:

select name, generic_plans, custom_plans from pg_prepared_statements;
```

```pg test
select 'plan_cache_mode force_custom_plan' as test,
       current_setting('plan_cache_mode') = 'force_custom_plan' as ok;
select 'by_customer(1) uchun reja Seq Scan' as test,
       plan_json('execute by_customer(1)') like '%Seq Scan%' as ok;
select 'by_customer(1500) uchun reja indeksdan foydalanadi' as test,
       plan_json('execute by_customer(1500)') like '%Index%' as ok;
select 'reja custom: parametr belgisi yo''q' as test,
       plan_json('execute by_customer(1500)') not like '%$1%' as ok;
select 'by_customer prepared statement''i mavjud' as test,
       (select count(*) from pg_prepared_statements where name = 'by_customer') = 1 as ok;
```

## Qachon qo'llamaslik kerak

- Hamma joyda `force_custom_plan` ni yoqib qo'ymang. Yuqori chastotali oddiy so'rovlarda rejalash CPU vaqtini sezilarli oshiradi va generic plan aynan shu tejash uchun mavjud. Muammo bitta so'rovda bo'lsa, faqat o'sha so'rov yoki rol uchun qo'llang.
- `force_generic_plan` ni skew'li ma'lumotda ishlatmang. Rejalash vaqtini nolga tushiradi, lekin hamma qiymatga bir xil reja beradi.
- "Birinchi besh bajarish tezligi" bo'yicha xulosa chiqarmang: reja beshinchi va oltinchi bajarish o'rtasida o'zgarishi mumkin. Prepared statement ishlashini o'lchaganda kamida o'nlab chaqiriq qiling.
- Parametr qiymatiga bog'liq qismni prepared statement'ga yashirmang. Masalan, `WHERE status = $1` bo'lib `status` ning 99 foizi bitta qiymat bo'lsa, generic plan ikki xil holatning birini yomon baholaydi. Bunday qiymatlar kam bo'lsa, ularni so'rov matniga qo'yib alohida so'rov qiling.
- Laboratoriyada hisoblagichlar (`generic_plans`, `custom_plans`) bitta sessiyani ko'rsatadi. Production'da har backend o'z keshiga ega, bir xil so'rovning hisobi har ulanishda boshqa.

## Production'da

- Sekin so'rov faqat ilovada sekin, psql'da qo'lda yozilganda tez bo'lsa, birinchi shubha generic plan. Sessiyada `PREPARE` qilib, besh marta chaqiring va `EXPLAIN EXECUTE` dagi `$1` belgisini qidiring, yoki `EXPLAIN (GENERIC_PLAN)` bilan generic rejani bevosita ko'ring.
- `pg_prepared_statements` faqat joriy sessiyadagi statement'larni ko'rsatadi. Barcha sessiyalar bo'yicha statistika uchun `pg_stat_statements` da `generic_plan_calls` va `custom_plan_calls` ustunlari bor (64-darsda).
- `auto_explain` (64-darsda) ilova ichidagi haqiqiy rejani log'ga yozadi, shu bilan generic plan'ni jonli so'rovda ko'rish mumkin.
- Sozlamani qatlamlab qo'ying: `ALTER ROLE report_user SET plan_cache_mode = force_custom_plan` kabi kerakli rol yoki ma'lumotlar bazasi uchun, butun server uchun emas. Sozlama keshlangan reja bajarilayotganda hisobga olinadi, shuning uchun mavjud statement'lar uchun ham ishlaydi (yangi sessiyada).
- Katta jadvalda `ANALYZE` yoki DDL keshlangan rejalarni bekor qiladi: bir vaqtda ko'p backend qayta rejalashga o'tadi. Bu yuklama cho'qqisi sifatida ko'rinishi mumkin.

## Xulosa

- Parametrli prepared statement custom plan (har chaqiriqda aniq qiymat bilan) yoki generic plan (qiymatga bog'liq emas, `$1` bilan) ishlatadi.
- `plan_cache_mode = auto`: birinchi besh bajarish custom plan, keyin generic plan narxi o'rtacha custom narx (rejalash narxi bilan) dan past bo'lsa generic plan tanlanadi va custom'lar o'rtachasi endi yangilanmaydi.
- Skew'li ma'lumotda generic plan og'ir qiymat uchun yomon reja berishi mumkin. `force_custom_plan` va `force_generic_plan` qarorni bekor qiladi; sozlama bajarish paytida hisobga olinadi.
- DDL yoki statistika yangilanishi keshlangan rejani bekor qiladi, `search_path` o'zgarsa statement qayta parse qilinadi.
- Reja turini `EXPLAIN EXECUTE` dagi `$1` belgisi, `pg_prepared_statements.generic_plans/custom_plans` va `EXPLAIN (GENERIC_PLAN)` bilan aniqlang.
- Keyingi dars: executor modeli (Volcano) va JIT, ya'ni tayyor reja qanday bajariladi.
