---
n: 61
slug: subquery-cte
title: "Subquery, CTE va pull-up: planner so'rovni qanday qayta yozadi"
summary: "Planner join tartibini tanlashdan oldin so'rov daraxtini qayta yozadi: oddiy subquery'ni tashqi so'rovga qo'shadi (pull-up), IN va EXISTS ni semi join'ga, NOT EXISTS ni anti join'ga aylantiradi. WITH so'rovi (CTE) PostgreSQL 12 dan beri bir marta murojaat qilinsa tashqi so'rovga qo'shiladi, bir necha marta murojaat qilinsa materialize bo'ladi; MATERIALIZED va NOT MATERIALIZED shu qarorni bekor qiladi. GROUP BY, LIMIT, DISTINCT va OFFSET 0 subquery'ni pull-up qilishga to'sqinlik qiladi (optimization fence). from_collapse_limit (8) pull-up chegarasini belgilaydi. Laboratoriyada bir xil so'rovning reja o'zgarishi EXPLAIN bilan ko'rsatiladi."
duration: 55
sources:
  - id: src-optimizer
    note: "optimizer/README va prep/prepjointree.c: pull_up_sublinks (ANY va EXISTS sublink'larni semi join va anti join'ga aylantirish), pull_up_subqueries va is_simple_subquery (agregat, GROUP BY, DISTINCT, ORDER BY, LIMIT/OFFSET, WITH, volatile funksiya, FOR UPDATE bor subquery pull-up qilinmaydi)"
  - id: pg-query-path
    note: "Query Path bobi: so'rov parser, rewriter, planner va executor orqali o'tadi; rewriter qoidalari va view'larning so'rov daraxtiga ochilishi"
  - id: rogov
    note: "Kitobning subquery va CTE haqidagi qismlari fon sifatida; bu darsdagi har bir fakt PostgreSQL 19 hujjati (queries.sgml, config.sgml), prepjointree.c manba kodi va laboratoriya natijasi bilan qayta tekshirilgan"
quiz:
  - q: "WITH o AS (SELECT * FROM orders) SELECT * FROM o WHERE customer_id = 77 so'rovida orders.customer_id bo'yicha indeks bor. PostgreSQL 12 va undan keyingi versiyalarda reja qanday bo'ladi?"
    options:
      - "Avval butun orders materialize qilinadi, filtr esa indekssiz CTE Scan ustida ishlaydi"
      - "CTE har doim optimization fence bo'lib qoladi, shuning uchun indeks ishlatilmaydi"
      - "CTE tashqi so'rovga qo'shiladi va customer_id bo'yicha indeks ishlatilishi mumkin"
      - "Planner CTE'ni alohida rejalaydi, so'ng chiqqan har bir qatorni indeksdan qayta o'qiydi"
    answer: 2
    explain: "Hujjat: yon ta'sirsiz (volatile funksiyasiz) va rekursiv bo'lmagan WITH so'rovi default'da bir marta murojaat qilinganda tashqi so'rovga qo'shiladi, natijada reja SELECT * FROM orders WHERE customer_id = 77 bilan bir xil bo'ladi. 12 dan oldingi versiyalarda CTE doim fence edi."
  - q: "Bir CTE ikki marta ishlatilgan (o a JOIN o b ...), tashqi so'rovda a.id = 5 sharti bor va planner ikkala tomonda CTE Scan ko'rsatdi. Indeksdan foydalanish uchun nima qilish kerak?"
    options:
      - "CTE'ni NOT MATERIALIZED qilish: shunda a.id = 5 sharti orders skaniga tusha oladi"
      - "work_mem ni oshirish: materialize bo'lgan CTE xotiraga sig'sa, indeks bo'yicha qidiriladi"
      - "CTE ichiga OFFSET 0 qo'shish: planner tashqi shartni ichkariga tushiradi"
      - "enable_seqscan = off qilish: CTE Scan o'rniga orders indeksi ishlatiladi"
    answer: 0
    explain: "Ko'p murojaat qilingan CTE default'da materialize bo'ladi va tashqi shart uning ichiga tushmaydi. NOT MATERIALIZED shartlarni orders skaniga tushiradi. Narx: CTE tanasi har murojaat uchun alohida hisoblanishi mumkin, shuning uchun qimmat yoki volatile funksiyali CTE uchun mos emas. OFFSET 0 fence qo'shadi, aksini qiladi."
  - q: "Subquery'ni tashqi so'rovga qo'shishni (pull-up) qaysi birisi to'xtatadi?"
    options:
      - "Subquery ichida oddiy WHERE sharti va ikki jadvalli ichki JOIN bo'lishi"
      - "Subquery jadvaldan tanlab, ustunlar ustida arifmetik ifoda hisoblashi"
      - "Subquery SELECT * FROM jadval ko'rinishida yozilib, alias olgan bo'lishi"
      - "Subquery'da LIMIT, OFFSET, GROUP BY, DISTINCT, agregat yoki ORDER BY bo'lishi"
    answer: 3
    explain: "is_simple_subquery agregat, oyna funksiyasi, GROUP BY, HAVING, ORDER BY, DISTINCT, LIMIT/OFFSET, WITH, FOR UPDATE yoki target ro'yxatida volatile funksiya bor subquery'ni pull-up qilmaydi. Oddiy WHERE va JOIN to'sqinlik qilmaydi."
  - q: "WHERE customer_id NOT IN (SELECT customer_id FROM blocked) va WHERE NOT EXISTS (SELECT 1 FROM blocked b WHERE b.customer_id = o.customer_id) mantiqan bir xil ko'rinadi. Planner ularni nega bir xil ishlatmaydi?"
    options:
      - "NOT IN eskirgan sintaksis, planner uni optimallashtirmay qator-baqator bajaradi"
      - "NOT IN ro'yxatda NULL bo'lsa hammasini rad etadi, shuning uchun anti join emas"
      - "NOT EXISTS korrelyatsiyali bo'lgani uchun har qatorda qayta bajariladigan SubPlan bo'ladi"
      - "Farq yo'q: planner ikkala yozuvni ham aynan bir xil Hash Anti Join rejasiga aylantiradi"
    answer: 1
    explain: "pull_up_sublinks ANY (IN) va EXISTS sublink'larini va ularning NOT EXISTS shaklini semi/anti join'ga aylantiradi, lekin NOT IN ni emas: NULL qiymatlar tufayli NOT IN natijasi boshqacha. Natijada NOT IN odatda hashed SubPlan bilan ishlaydi va qiymatlar katta bo'lsa sekin yoki xotira talab qiladi."
  - q: "from_collapse_limit = 1 qo'yilganda nima o'zgaradi?"
    options:
      - "CTE'lar materialize bo'lishni to'xtatadi va tashqi so'rovga qo'shib yuboriladi"
      - "Planner IN va EXISTS sublink'larini semi join qilmay, SubPlan bilan bajaradi"
      - "Hamma subquery'lar avval vaqtinchalik jadvalga yozilib, keyin ANALYZE qilinadi"
      - "Subquery FROM ro'yxati tashqisiga qo'shilmaydi, join tartibi cheklanadi"
    answer: 3
    explain: "from_collapse_limit: subquery'ning FROM ro'yxati tashqi ro'yxatga faqat natija shu sondan oshmasa qo'shiladi (default 8). 1 da ro'yxatlar birlashmaydi: subquery ichidagi jadvallar avval o'zaro birlashtiriladi, natija esa tashqi join'ga yagona blok bo'lib kiradi. join_collapse_limit esa explicit JOIN tartibini boshqaradi (58-darsda). CTE materializatsiyasi va sublink aylantirish bu sozlamaga bog'liq emas."
  - q: "Katta jadvalda hisobot view'ida WITH ... AS (SELECT ... FROM big) ikki marta ishlatilgan va tashqi so'rov doim bitta qatorni filtrlaydi. Qaysi o'zgartirish eng mantiqiy?"
    options:
      - "Tanasi yengil va deterministik bo'lsa NOT MATERIALIZED, qimmat bo'lsa MATERIALIZED"
      - "Har qanday holatda NOT MATERIALIZED qo'yish, chunki filtrni ichkariga tushirish tezroq"
      - "CTE o'rniga har safar vaqtinchalik jadval yaratish: unga tashqi shart o'zi tushadi"
      - "big jadvalida ANALYZE ishlatish: yangi statistika CTE'ni so'rovga qo'shib yuboradi"
    answer: 0
    explain: "NOT MATERIALIZED shartlarni CTE ichiga tushiradi, lekin CTE tanasi har murojaat uchun qayta hisoblanishi mumkin. Hujjat misoli: qimmat funksiya bir marta chaqirilishi uchun materialize kerak. Qaror CTE tanasi narxi va tashqi shartning selektivligiga bog'liq."
task:
  title: "Hisobot view'idagi CTE'ni qo'shib yuboring"
  prompt: |
    Starter `orders` jadvali, `plan_json(text)` yordamchisi va `report` view'ini yaratadi. View ichida `o` CTE'si ikki marta ishlatiladi (`a` va `b`), shuning uchun planner uni materialize qiladi va `select * from report` rejasi `CTE Scan` ishlatadi, indeksdan foydalanmaydi.

    View'ni shunday qayta yarating, CTE tashqi so'rovga qo'shilsin: reja `CTE Scan` siz bo'lsin va `orders` indeksidan foydalansin. View'ning ustunlari (`id`, `total`, `other_total`) va natijasi o'zgarmasin, `orders` jadvaliga tegmang.
  lang: sql
  starter: |
    create table orders (id int primary key, customer_id int not null, total numeric(10,2), status text);
    insert into orders select g, 1 + g % 2000, g % 500, case when g % 50 = 0 then 'open' else 'done' end
    from generate_series(1, 30000) g;
    create index on orders (customer_id);
    analyze orders;

    create function plan_json(q text) returns text language plpgsql as $$
    declare r text;
    begin
      execute 'explain (format json) ' || q into r;
      return r;
    end $$;

    create view report as
    with o as (select * from orders)
    select a.id, a.total, b.total as other_total
    from o a join o b on b.customer_id = a.customer_id
    where a.id = 5;

    -- bu yerda view'ni qayta yarating:

    select count(*) as qatorlar from report;
  solution: |
    create table orders (id int primary key, customer_id int not null, total numeric(10,2), status text);
    insert into orders select g, 1 + g % 2000, g % 500, case when g % 50 = 0 then 'open' else 'done' end
    from generate_series(1, 30000) g;
    create index on orders (customer_id);
    analyze orders;

    create function plan_json(q text) returns text language plpgsql as $$
    declare r text;
    begin
      execute 'explain (format json) ' || q into r;
      return r;
    end $$;

    create view report as
    with o as (select * from orders)
    select a.id, a.total, b.total as other_total
    from o a join o b on b.customer_id = a.customer_id
    where a.id = 5;

    create or replace view report as
    with o as not materialized (select * from orders)
    select a.id, a.total, b.total as other_total
    from o a join o b on b.customer_id = a.customer_id
    where a.id = 5;

    select count(*) as qatorlar from report;
  solutionNotes: |
    - CTE ikki marta ishlatilgani uchun default'da materialize bo'ladi: tashqi `a.id = 5` sharti CTE ichiga tushmaydi, reja butun `orders` ni o'qib `CTE Scan` hosil qiladi.
    - `WITH o AS NOT MATERIALIZED (...)` CTE'ni tashqi so'rovga qo'shishni majburlaydi, shartlar `orders` skaniga tushadi va `id` hamda `customer_id` indekslari ishlatiladi.
    - `CREATE OR REPLACE VIEW` ustunlar nomi va turi o'zgarmasa ishlaydi. Boshqa yo'l: view'ni `DROP VIEW` va `CREATE VIEW` bilan qayta yaratish.
    - Narx: `NOT MATERIALIZED` bilan CTE tanasi har murojaat uchun alohida rejalanadi va bajariladi. Bu yerda tana yengil (`select * from orders`), shuning uchun foyda aniq. Qimmat hisob bo'lsa, materialize qoldirish to'g'riroq.
    - `OFFSET 0` yoki `LIMIT` qo'shish aksini qiladi: ular fence yaratadi va shartlar subquery ichiga tushmaydi.
  checklist:
    - "report view'i mavjud va ustunlari id, total, other_total"
    - "view 15 qator qaytaradi"
    - "reja CTE Scan ishlatmaydi"
    - "reja orders indeksidan foydalanadi"
---

## Muammo

Hisobot so'rovi o'qish uchun qulay bo'lsin deb `WITH` bloklariga bo'lingan: `WITH o AS (SELECT * FROM orders)`, keyin `o` ikki joyda ishlatiladi. Tashqi so'rovda `WHERE a.id = 5`. Qidiruv bitta qatorni topishi kerak, lekin so'rov 30 soniya ishlaydi va `EXPLAIN` da `CTE Scan` hamda butun jadvalni o'qiydigan `Seq Scan` bor, `orders` da esa kerakli indekslar bor. Jamoadagi bir kishi "PostgreSQL CTE'ni har doim fence qiladi, 12 dan beri ham" deydi, boshqasi "yo'q, endi hammasi qo'shib yuboriladi" deydi. Ikkalasi qisman haqli, shuning uchun qoidani aniq bilish kerak.

Xuddi shu savol oddiy subquery'larga ham tegishli. `FROM (SELECT ...) s WHERE s.x = 1` ichiga shart tushadimi? `IN (SELECT ...)` har tashqi qator uchun qayta bajariladimi? Planner join tartibini tanlashdan oldin so'rov daraxtini qayta yozadi va bu bosqichda reja shakli ko'p jihatdan hal bo'ladi. Bu dars qaysi qurilmalar qo'shiladi, qaysilari qo'shilmaydi va buni nimadan bilish mumkinligini ko'rsatadi.

## Asosiy g'oya

### Subquery pull-up

Planner join tartibini tanlashdan oldin (58-darsda batafsil) so'rov daraxtini soddalashtiradi. Asosiy qurilma: `FROM` ichidagi oddiy subquery'ni tashqi so'rovga qo'shib yuborish (`pull_up_subqueries`). Subquery'dagi jadvallar tashqi so'rovning jadvallariga aylanadi, shartlari tashqi shartlarga qo'shiladi. Natijada planner bu jadvallarni boshqalari bilan birga ko'radi: join tartibini erkin tanlaydi va tashqi shartlarni skanga tushiradi. Qo'shilgan subquery rejada ko'rinmaydi: `Subquery Scan` tuguni yo'qoladi.

Hamma subquery qo'shilmaydi. `is_simple_subquery` (`prepjointree.c`) ro'yxati aniq: agregat, oyna funksiyasi, `GROUP BY`, `HAVING`, `ORDER BY`, `DISTINCT`, `LIMIT` yoki `OFFSET`, `WITH`, `FOR UPDATE`, target ro'yxatida set-returning yoki volatile funksiya, to'plam operatsiyalari (`UNION` va hokazo; oddiy `UNION ALL` boshqa yo'l bilan) bo'lsa, subquery o'zicha alohida rejalanadi va rejada `Subquery Scan` bo'lib qoladi. Bu ro'yxatni bilish foydali: `OFFSET 0` ma'nosi o'zgarmagan holda subquery'ni pull-up'dan ushlab turadi, ya'ni ataylab optimization fence yaratish usuli. Ko'p ORM va eski SQL'larda shunday bo'lgan, hozir esa ko'pincha zarar qiladi.

### Sublink: IN, EXISTS va semi join

`WHERE x IN (SELECT ...)` va `WHERE EXISTS (SELECT ...)` sublink deyiladi. Agar ular `WHERE` yoki `JOIN ... ON` ning yuqori darajasida turgan bo'lsa, `pull_up_sublinks` ularni semi join'ga aylantiradi: tashqi qator ichki tomonda kamida bitta mos qator bo'lsa saqlanadi, ichki tomondan nusxalar ko'paymaydi. `NOT EXISTS` anti join'ga aylanadi: mos qator yo'q bo'lsa saqlanadi. Semi va anti join oddiy join kabi baholanadi, shuning uchun hash, merge va nested loop usullaridan biri tanlanadi va tartib o'zgarishi mumkin.

Istisno `NOT IN`. `x NOT IN (SELECT y ...)` da ichki ro'yxatda bitta `NULL` bo'lsa natija hamma qator uchun noma'lum bo'lib qoladi (qator rad etiladi). `NOT EXISTS` bunday qilmaydi. Semantika boshqa bo'lgani uchun planner `NOT IN` ni anti join'ga aylantira olmaydi va u odatda `SubPlan` bo'lib qoladi. Bu bilimning amaliy natijasi: yangi kod uchun `NOT EXISTS` ni tanlang.

### CTE: qo'shiladimi yoki materialize bo'ladimi

PostgreSQL 12 gacha har `WITH` so'rovi alohida bajarilib, natijasi saqlanardi: bu fence edi. 12 dan boshlab qoida shunday (`queries.sgml`): `WITH` so'rovi rekursiv bo'lmasa va yon ta'sirsiz bo'lsa (volatile funksiya yo'q SELECT), uni tashqi so'rovga qo'shish mumkin. Default qaror murojaatlar soniga bog'liq: bir marta murojaat qilinsa qo'shiladi, bir necha marta murojaat qilinsa materialize bo'ladi. Materialize bo'lgan CTE bir marta hisoblanadi va ko'p joyda o'qiladi (`CTE Scan`), lekin tashqi so'rovdagi shartlar uning ichiga tushmaydi. Hujjat ikkala tomonni aytadi: bu qimmat hisobni bir marta qilish uchun foydali, lekin tashqi shartlarni skanga tushirishni to'sadi.

Qarorni `MATERIALIZED` yoki `NOT MATERIALIZED` bilan bekor qilish mumkin. `NOT MATERIALIZED` shartlarni tushiradi, lekin CTE tanasi har murojaat uchun qayta hisoblanishi mumkin (hujjat: bu foydali, agar har murojaat tanadan faqat kichik qism olsa). `MATERIALIZED` esa qimmat funksiya bir marta chaqirilishini kafolatlaydi. Yon ta'sirli CTE (masalan `INSERT ... RETURNING` yoki `DELETE ... RETURNING`) har doim aynan bir marta ishlaydi va qo'shilmaydi.

## Chuqurroq: planner qaysi bosqichda nimani qiladi

So'rov planner'ga kelganda (rewriter view'larni allaqachon ochib bo'lgan) `subquery_planner` bir necha oldindan qadamni qiladi: avval `pull_up_sublinks` (IN/EXISTS), keyin `pull_up_subqueries` (FROM'dagi subquery'lar), keyin ifodalarni soddalashtirish va shartlarni join daraxtiga taqsimlash. Shundan so'ngina join tartibi tanlanadi (`make_one_rel`). Bu tartib muhim: pull-up join tartibi tanlanadigan jadvallar sonini ko'paytiradi.

Shu sababli `from_collapse_limit` (default 8) mavjud: subquery tashqi so'rovga faqat natijaviy `FROM` ro'yxati shu sondan oshmasa qo'shiladi. Aks holda subquery alohida rejalanadi va uning ichki rejasi yagona blok sifatida join'ga kiradi. Bu kichik qiymat rejalash vaqtini kamaytiradi va yomon reja ehtimolini oshiradi. `join_collapse_limit` esa explicit `JOIN` yozuvini tartiblashni boshqaradi (58-darsda), `from_collapse_limit` ga o'xshash, lekin boshqa qurilma uchun. Ikkalasi ham `geqo_threshold` (12) ga yaqinlashsa GEQO yoqilishi mumkin degan ogohlantirish bor.

Qo'shilmaydigan subquery'ning ichi mustaqil rejalanadi. Masalan `GROUP BY` li subquery rejada `HashAggregate` bo'lib join'ning ichida turadi. Tashqi shartlarni ichkariga tushirish uchun alohida qoidalar bor, shuning uchun natijani `EXPLAIN` da tekshiring. Ichki so'rov katta bo'lsa, shartni qo'lda ichkariga ko'chirish ishonchli usul.

Korrelyatsiyalangan skalyar subquery (`SELECT (SELECT max(x.total) FROM orders x WHERE x.customer_id = o.customer_id)`) join'ga aylanmaydi: u `SubPlan` bo'lib qoladi va tashqi qator uchun alohida bajariladi. Tashqi qatorlar kam bo'lsa va ichki tomonda indeks bo'lsa bu yaxshi, tashqi qatorlar ko'p bo'lsa `JOIN` yoki `LATERAL` bilan qayta yozish kerak.

## Misol: CTE, fence va sublink rejalar

Birinchi blok `orders` jadvalida bir xil so'rovning CTE variantlarini taqqoslaydi. Jadvalda 30 000 qator, `customer_id` bo'yicha indeks bor, har mijozda 15 ta buyurtma. Birinchi so'rov: CTE bir marta ishlatilgan. Ikkinchisi: shu so'rov `MATERIALIZED` bilan. Uchinchisi: CTE ikki marta ishlatilgan (default). To'rtinchisi: xuddi shu so'rov `NOT MATERIALIZED` bilan.

```pg run
create table orders (id int primary key, customer_id int not null, total numeric(10,2), status text);
insert into orders select g, 1 + g % 2000, g % 500, case when g % 50 = 0 then 'open' else 'done' end
from generate_series(1, 30000) g;
create index on orders (customer_id);
analyze orders;

explain (costs off)
with o as (select * from orders) select * from o where customer_id = 77;

explain (costs off)
with o as materialized (select * from orders) select * from o where customer_id = 77;

explain (costs off)
with o as (select * from orders)
select * from o a join o b on b.customer_id = a.customer_id where a.id = 5;

explain (costs off)
with o as not materialized (select * from orders)
select * from o a join o b on b.customer_id = a.customer_id where a.id = 5;
```

```text
Bitmap Heap Scan on orders
  Recheck Cond: (customer_id = 77)
  ->  Bitmap Index Scan on orders_customer_id_idx
        Index Cond: (customer_id = 77)

CTE Scan on o
  Filter: (customer_id = 77)
  CTE o
    ->  Seq Scan on orders

Hash Join
  Hash Cond: (b.customer_id = a.customer_id)
  CTE o
    ->  Seq Scan on orders
  ->  CTE Scan on o b
  ->  Hash
        ->  CTE Scan on o a
              Filter: (id = 5)

Nested Loop
  ->  Index Scan using orders_pkey on orders
        Index Cond: (id = 5)
  ->  Bitmap Heap Scan on orders orders_1
        Recheck Cond: (orders.customer_id = customer_id)
        ->  Bitmap Index Scan on orders_customer_id_idx
              Index Cond: (customer_id = orders.customer_id)
```

Birinchi reja oddiy `SELECT * FROM orders WHERE customer_id = 77` ning rejasi bilan bir xil: `CTE` tuguni yo'q, shart skanga tushgan. `MATERIALIZED` bilan esa `CTE Scan` va uning ostida butun `orders` o'qiladi, shart esa `CTE Scan` ustidagi filtr bo'lib qoladi. Ikkita murojaatli CTE default'da materialize bo'ladi: `a.id = 5` sharti ichkariga tushmaydi, `a` tomonidagi `id = 5` sharti `CTE Scan` ustida filtr bo'lib qoldi va ikkala `CTE Scan` `Hash Join` bilan birlashadi. `NOT MATERIALIZED` bilan ikkala tomon ham oddiy `orders` skaniga aylanadi: `id = 5` bo'yicha `Index Scan` tashqi tomonda, `customer_id` bo'yicha `Bitmap Index Scan` esa `Nested Loop` ichida. Aynan shu hujjat misolining laboratoriya ko'rinishi.

Ikkinchi blok subquery'larni ko'rsatadi. Birinchi uchta so'rov bir xil shart (`status = 'open'` va `customer_id = 77`) ni oddiy subquery, `OFFSET 0` va katta `LIMIT` bilan beradi. Keyin `IN`, `EXISTS`, `NOT EXISTS`, `NOT IN` va korrelyatsiyalangan skalyar subquery keladi.

```pg run
create table orders (id int primary key, customer_id int not null, total numeric(10,2), status text);
insert into orders select g, 1 + g % 2000, g % 500, case when g % 50 = 0 then 'open' else 'done' end
from generate_series(1, 30000) g;
create index on orders (customer_id);
create table blocked (customer_id int);
insert into blocked values (1), (2), (3);
analyze;

explain (costs off)
select * from (select * from orders where status = 'open') s where s.customer_id = 77;

explain (costs off)
select * from (select * from orders where status = 'open' offset 0) s where s.customer_id = 77;

explain (costs off)
select * from (select * from orders where status = 'open' limit 100000) s where s.customer_id = 77;

explain (costs off)
select * from orders where customer_id in (select customer_id from orders where total > 498);

explain (costs off)
select * from orders o where exists (select 1 from orders x where x.customer_id = o.customer_id and x.total > 498);

explain (costs off)
select * from orders o where not exists (select 1 from blocked b where b.customer_id = o.customer_id);

explain (costs off)
select * from orders o where o.customer_id not in (select customer_id from blocked);

explain (costs off)
select o.id, (select max(x.total) from orders x where x.customer_id = o.customer_id)
from orders o where o.id < 3;
```

```text
Bitmap Heap Scan on orders
  Recheck Cond: (customer_id = 77)
  Filter: (status = 'open'::text)
  ->  Bitmap Index Scan on orders_customer_id_idx
        Index Cond: (customer_id = 77)

Subquery Scan on s
  Filter: (s.customer_id = 77)
  ->  Seq Scan on orders
        Filter: (status = 'open'::text)

Subquery Scan on s
  Filter: (s.customer_id = 77)
  ->  Limit
        ->  Seq Scan on orders
              Filter: (status = 'open'::text)

Hash Join
  Hash Cond: (orders.customer_id = orders_1.customer_id)
  ->  Seq Scan on orders
  ->  Hash
        ->  Unique
              ->  Sort
                    Sort Key: orders_1.customer_id
                    ->  Seq Scan on orders orders_1
                          Filter: (total > '498'::numeric)

Hash Join
  Hash Cond: (o.customer_id = x.customer_id)
  ->  Seq Scan on orders o
  ->  Hash
        ->  Unique
              ->  Sort
                    Sort Key: x.customer_id
                    ->  Seq Scan on orders x
                          Filter: (total > '498'::numeric)

Hash Anti Join
  Hash Cond: (o.customer_id = b.customer_id)
  ->  Seq Scan on orders o
  ->  Hash
        ->  Seq Scan on blocked b

Seq Scan on orders o
  Filter: (NOT (ANY (customer_id = (hashed SubPlan any_1).col1)))
  SubPlan any_1
    ->  Seq Scan on blocked

Index Scan using orders_pkey on orders o
  Index Cond: (id < 3)
  SubPlan expr_1
    ->  Aggregate
          ->  Bitmap Heap Scan on orders x
                Recheck Cond: (customer_id = o.customer_id)
                ->  Bitmap Index Scan on orders_customer_id_idx
                      Index Cond: (customer_id = o.customer_id)
```

Birinchi reja: oddiy subquery qo'shilgan, `Subquery Scan` yo'q va ikkala shart ham `orders` skaniga tushgan. `OFFSET 0` va `LIMIT` bilan `Subquery Scan on s` paydo bo'ladi: ichida `status = 'open'` bilan skan, tashqarida esa `customer_id = 77` filtri. Natija bir xil, lekin indeksdan foydalanilmaydi: fence shartni ichkariga o'tkazmadi. `IN` va `EXISTS` semi join'ga aylangan: ularda `Join` tuguni bor va ichki tomon `Sort` va `Unique` bilan takrorlardan tozalanadi (nusxalar tashqi qatorlarni ko'paytirmasligi uchun). `NOT EXISTS` `Hash Anti Join` bo'ldi. `NOT IN` esa join bo'lmadi: shart `Seq Scan` ustidagi `NOT (ANY ...)` filtri bo'lib qoldi va `hashed SubPlan any_1` ishlatadi. Oxirgi so'rovda skalyar subquery `SubPlan expr_1` sifatida ko'rinadi va tashqi qator uchun alohida bajariladi.

Uchinchi blok pull-up'ning chegaralarini ko'rsatadi. Subquery ikkita jadvalni birlashtiradi; avval `from_collapse_limit` default'da, keyin 1 da. Oxirida `GROUP BY` va `DISTINCT` bo'lgan subquery.

```pg run
create table customers (id int primary key, country text);
create table orders (id int primary key, customer_id int not null, total numeric(10,2), status text);
create table order_items (id int primary key, order_id int not null, qty int);
insert into customers select g, case when g % 100 = 0 then 'UZ' else 'XX' end from generate_series(1, 2000) g;
insert into orders select g, 1 + g % 2000, g % 500, case when g % 50 = 0 then 'open' else 'done' end
from generate_series(1, 30000) g;
insert into order_items select g, 1 + g % 30000, 1 + g % 5 from generate_series(1, 30000) g;
create index on orders (customer_id);
create index on order_items (order_id);
analyze;

explain (costs off)
select * from customers cu
join (select o.id, o.customer_id from orders o join order_items i on i.order_id = o.id where i.qty = 5) s
  on s.customer_id = cu.id
where cu.country = 'UZ';

set from_collapse_limit = 1;
explain (costs off)
select * from customers cu
join (select o.id, o.customer_id from orders o join order_items i on i.order_id = o.id where i.qty = 5) s
  on s.customer_id = cu.id
where cu.country = 'UZ';
reset from_collapse_limit;

explain (costs off)
select * from customers cu
join (select o.customer_id, count(*) n from orders o group by o.customer_id) s on s.customer_id = cu.id
where cu.country = 'UZ';

explain (costs off)
select * from customers cu
join (select distinct customer_id from orders o) s on s.customer_id = cu.id
where cu.country = 'UZ';
```

```text
Nested Loop
  ->  Hash Join
        Hash Cond: (o.customer_id = cu.id)
        ->  Seq Scan on orders o
        ->  Hash
              ->  Seq Scan on customers cu
                    Filter: (country = 'UZ'::text)
  ->  Index Scan using order_items_order_id_idx on order_items i
        Index Cond: (order_id = o.id)
        Filter: (qty = 5)

Hash Join
  Hash Cond: (o.customer_id = cu.id)
  ->  Hash Join
        Hash Cond: (o.id = i.order_id)
        ->  Seq Scan on orders o
        ->  Hash
              ->  Seq Scan on order_items i
                    Filter: (qty = 5)
  ->  Hash
        ->  Seq Scan on customers cu
              Filter: (country = 'UZ'::text)

Hash Join
  Hash Cond: (o.customer_id = cu.id)
  ->  HashAggregate
        Group Key: o.customer_id
        ->  Seq Scan on orders o
  ->  Hash
        ->  Seq Scan on customers cu
              Filter: (country = 'UZ'::text)

Hash Join
  Hash Cond: (o.customer_id = cu.id)
  ->  HashAggregate
        Group Key: o.customer_id
        ->  Seq Scan on orders o
  ->  Hash
        ->  Seq Scan on customers cu
              Filter: (country = 'UZ'::text)
```

Default'da subquery qo'shilgan va uchala jadval bir join daraxtida tartiblangan: `orders` avval `customers` bilan, keyin `order_items` indeks bo'yicha birlashadi (`Nested Loop`). `from_collapse_limit = 1` bilan subquery tashqi so'rovga qo'shilmaydi: `orders` va `order_items` avval o'zaro `Hash Join` bo'ladi, `customers` bilan esa keyin birlashadi, reja boshqa shaklga o'tadi. `GROUP BY` li subquery ham, `DISTINCT` li subquery ham pull-up qilinmaydi: ular `HashAggregate` bo'lib join'ning ichida turadi.

### Mashq: hisobot view'idagi CTE'ni qo'shib yuboring

Starter `report` view'ini yaratadi: `o` CTE'si ikki marta ishlatilgan, shuning uchun u materialize bo'ladi va reja `CTE Scan` ishlatadi. View'ni qayta yarating, CTE tashqi so'rovga qo'shilsin va indeks ishlatilsin. Natija va ustunlar o'zgarmasligi kerak.

```pg run
create table orders (id int primary key, customer_id int not null, total numeric(10,2), status text);
insert into orders select g, 1 + g % 2000, g % 500, case when g % 50 = 0 then 'open' else 'done' end
from generate_series(1, 30000) g;
create index on orders (customer_id);
analyze orders;

create function plan_json(q text) returns text language plpgsql as $$
declare r text;
begin
  execute 'explain (format json) ' || q into r;
  return r;
end $$;

create view report as
with o as (select * from orders)
select a.id, a.total, b.total as other_total
from o a join o b on b.customer_id = a.customer_id
where a.id = 5;

-- bu yerda view'ni qayta yarating:

select count(*) as qatorlar from report;
```

```pg test
select 'report ustunlari id, total, other_total' as test,
       (select string_agg(column_name, ',' order by ordinal_position)
          from information_schema.columns where table_name = 'report') = 'id,total,other_total' as ok;
select 'view 15 qator qaytaradi' as test,
       (select count(*) from report) = 15 as ok;
select 'reja CTE Scan ishlatmaydi' as test,
       plan_json('select * from report') not like '%CTE Scan%' as ok;
select 'reja orders indeksidan foydalanadi' as test,
       plan_json('select * from report') like '%Index%' as ok;
select 'orders jadvali o''zgarmagan' as test,
       (select count(*) from orders) = 30000 as ok;
```

## Qachon qo'llamaslik kerak

- `NOT MATERIALIZED` ni ko'r-ko'rona hamma CTE'ga qo'ymang. Tanasi qimmat hisob (agregat, katta join, qimmat funksiya) bo'lgan va ko'p marta o'qiladigan CTE'da materializatsiya aynan kerakli: u hisobni bir marta qiladi.
- `OFFSET 0` va `LIMIT` ni optimization fence sifatida avtomatik ishlatmang. Ular shartni subquery ichiga tushirishni va indeksdan foydalanishni o'chiradi. Fence kerak bo'lsa (masalan rejalash noto'g'ri bo'lib, statistika to'g'rilanmaydigan holatda), sabab va vaqtinchalik ekanini kod izohida yozing.
- `NOT IN (subquery)` ni ichki ro'yxatda `NULL` bo'lishi mumkin bo'lgan ustun bilan ishlatmang. Natija kutilganidan boshqacha (qator chiqmaydi) va reja sekin. `NOT EXISTS` ni ishlating.
- Korrelyatsiyalangan skalyar subquery'ni katta tashqi to'plamda qoldirmang: har qator uchun `SubPlan` bajariladi. Bunday joyda `JOIN` yoki `LATERAL` ga o'ting.
- Reja shaklini ushlab turish uchun `from_collapse_limit` ni doimiy 1 qilmang. Rejalash vaqtini tejaydi, lekin join tartibi bilan bog'liq yaxshi rejalar yo'qoladi. Katta so'rovlar uchun kerak bo'lsa sessiya yoki rol darajasida o'zgartiring.
- Bu darsdagi qoidalar PostgreSQL 12 va undan yangi versiyalar uchun. Eski versiyada CTE har doim fence bo'lgan: eski kod yangi versiyada boshqacha ishlashi mumkin va aksincha.

## Production'da

- Sekin hisobotni ochganda avval `EXPLAIN` da `CTE Scan`, `Subquery Scan` va `SubPlan` tugunlarini qidiring: ular pull-up bo'lmagan joylarni ko'rsatadi. `CTE Scan` ostida butun jadval o'qilsa, tashqi shartni ichkariga olib o'ting yoki `NOT MATERIALIZED` ni sinang.
- `NOT MATERIALIZED` yoki `MATERIALIZED` qo'yganda ikkala variantni `EXPLAIN (ANALYZE, BUFFERS)` bilan solishtiring va farqni yozib qo'ying. Ko'p murojaatli CTE'ni qo'shsangiz tana har murojaat uchun bajariladi, buni `loops` ustunida ko'rasiz.
- ORM yoki query builder yaratgan so'rovlarda `OFFSET 0` va `LIMIT` li subquery'lar uchraydi: tashqi filtr indeksdan foydalanmayotgan bo'lsa shu joyni tekshiring.
- `NOT IN` ni log'dan topish uchun `EXPLAIN` da `SubPlan` va `NOT (ANY ...)` filtri ko'rinadi, `pg_stat_statements` (64-darsda) da so'rov matnini qidirsangiz bo'ladi. Bunday so'rovni `NOT EXISTS` ga o'zgartiring va natija qatorlari bir xil ekanini (NULL holatlarini ham) tekshiring.
- Ko'p jadvalli generatsiya qilingan so'rovlarda (BI vositalari, ORM) `from_collapse_limit` va `join_collapse_limit` ning default 8 qiymati rejalash vaqti bilan reja sifati o'rtasidagi kelishuv. O'zgartirishdan oldin rejalash vaqtini (`EXPLAIN (SUMMARY)` dagi `Planning Time`) o'lchang.

## Xulosa

- Planner join tartibini tanlashdan oldin so'rovni qayta yozadi: oddiy subquery tashqi so'rovga qo'shiladi (pull-up), `IN` va `EXISTS` semi join'ga, `NOT EXISTS` anti join'ga aylanadi.
- `GROUP BY`, `DISTINCT`, `ORDER BY`, `LIMIT`/`OFFSET`, agregat va volatile funksiyali subquery pull-up qilinmaydi; `OFFSET 0` ataylab fence yaratadi va shartlar ichkariga tushmaydi.
- CTE (PostgreSQL 12 dan): rekursiv bo'lmagan va yon ta'sirsiz CTE bir murojaatda qo'shiladi, ko'p murojaatda materialize bo'ladi; `MATERIALIZED` va `NOT MATERIALIZED` bu qarorni bekor qiladi, narxi tanani qayta hisoblash yoki shartni tushira olmaslik.
- `NOT IN` NULL semantikasi tufayli anti join bo'lmaydi; `NOT EXISTS` ni tanlang. Korrelyatsiyalangan skalyar subquery `SubPlan` bo'lib qoladi.
- `from_collapse_limit` (8) pull-up chegarasi: 1 da subquery alohida rejalanadi.
- Keyingi dars: prepared statement va plan cache, ya'ni reja qachon qayta ishlatiladi va qachon qayta tuziladi.
