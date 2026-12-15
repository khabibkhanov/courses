---
n: 50
slug: explain
title: "EXPLAIN o'qish: tugunlar, cost, rows, width"
summary: "EXPLAIN planner tuzgan reja daraxtini ko'rsatadi: har tugun uchun startup va total cost, rows (tugun chiqaradigan qatorlar soni, skanerlanganlari emas) va width (o'rtacha qator bo'yi, bayt). Cost o'zboshimcha birlikda, ota tugun cost'i bolalarniki bilan birga hisoblanadi, LIMIT startup va total orasida interpolyatsiya qiladi. Filter va Index Cond farqi, VERBOSE, COSTS OFF, SETTINGS, FORMAT JSON; oddiy EXPLAIN so'rovni bajarmaydi. Laboratoriyada seq scan cost'i relpages va reltuples'dan qayta hisoblanadi."
duration: 55
sources:
  - id: pg-explain
    note: "Performance Tips, 'Using EXPLAIN': reja tugunlar daraxti, qavs ichidagi to'rt son (startup cost, total cost, rows, width), cost o'zboshimcha birlikda va ota tugun cost'i bolalarni o'z ichiga oladi, rows tugun chiqargan qatorlar, seq scan cost'i (sahifalar * seq_page_cost) + (qatorlar * cpu_tuple_cost), WHERE filter sifatida ko'rinishi"
  - id: pg-sql-explain
    note: "SQL buyrug'i EXPLAIN: parametrlar (ANALYZE, VERBOSE, COSTS, SETTINGS, GENERIC_PLAN, FORMAT va boshqalar) va ularning default'lari, ANALYZE'siz so'rov bajarilmasligi, EXISTS va LIMIT'da planner startup cost bo'yicha interpolyatsiya qilishi"
  - id: winand
    note: "Kitobning execution plan'larni o'qishga bag'ishlangan bo'limi (PostgreSQL varianti) tugunlar nomlarini va planni pastdan yuqoriga o'qishni tushuntiradi; bu darsdagi har bir fakt PostgreSQL 19 hujjati va laboratoriya natijasi bilan qayta tekshirilgan"
quiz:
  - q: "Reja: Limit (cost=1142.29..1142.31 rows=10), uning ostida Sort (cost=1142.29..1217.29 rows=30000), uning ostida Seq Scan (cost=0.00..494.00). Nega Limit'ning total cost'i Sort'ning total cost'idan (1217.29) shuncha kichik?"
    options:
      - "EXPLAIN xato hisoblagan, ota tugun cost'i bolaniki bilan bir xil bo'lishi kerak"
      - "Limit Sort'ning qiymatlarini tashlab, faqat o'zining CPU xarajatini ko'rsatadi"
      - "Sort birinchi qatorni berishdan oldin hamma kirishni saralashi kerak (startup cost yuqori), Limit esa qolgan ish qismining faqat 10/30000 ulushini oladi"
      - "Limit indeksdan foydalanyapti, shuning uchun Sort kerak emas"
    answer: 2
    explain: "Limit startup cost'ni bolasidan oladi (1142.29: saralash tugamaguncha birinchi qator chiqmaydi), total cost esa startup bilan bolaning total cost'i orasida chiqariladigan qatorlar ulushiga qarab interpolyatsiya qilinadi: (1217.29 - 1142.29) * 10/30000 = 0.025. Birinchi variant ota cost bolalarni o'z ichiga oladi qoidasini noto'g'ri qo'llaydi: qoida to'liq bajarilish uchun, LIMIT esa to'liq bajarilishga yetmaydi. Uchinchi va to'rtinchi variantlar rejada yo'q narsani da'vo qiladi."
  - q: "Seq Scan on orders (cost=0.00..569.00 rows=6000 width=23), Filter: (status = 'new'). Jadvalda 30000 qator bor. rows=6000 nimani bildiradi?"
    options:
      - "Tugun diskdan 6000 qator o'qiydi, qolganini o'qimaydi"
      - "Tugun filtrdan o'tgan va yuqoriga uzatiladigan qatorlar soni bahosi; skanerlangan qatorlar esa baribir 30000"
      - "Aniq natija: so'rov albatta 6000 qator qaytaradi"
      - "Statistika yig'ish uchun olingan tanlama hajmi"
    answer: 1
    explain: "rows tugun chiqaradigan qatorlar soni, skanerlanganlari emas. Seq Scan jadvalni to'liq o'qiydi (shuning uchun cost 494 dan 569 ga o'sdi: 30000 qator uchun cpu_operator_cost), filtr esa chiqishni kamaytiradi. rows baho, kafolat emas: uni EXPLAIN ANALYZE dagi haqiqiy son bilan solishtirish kerak (51-dars)."
  - q: "Dasturchi DELETE FROM orders WHERE status = 'cancelled' ustida oddiy EXPLAIN ishga tushirdi, keyin uni EXPLAIN ANALYZE bilan almashtirdi. Ma'lumotlar uchun nima o'zgaradi?"
    options:
      - "Oddiy EXPLAIN ham, EXPLAIN ANALYZE ham o'chirmaydi: EXPLAIN faqat reja ko'rsatadi"
      - "Oddiy EXPLAIN o'chiradi, ANALYZE esa rejani ko'rsatib, o'chirishni bekor qiladi"
      - "Ikkalasi ham qatorlarni o'chiradi"
      - "Oddiy EXPLAIN hech narsani bajarmaydi, EXPLAIN ANALYZE esa DELETE'ni haqiqatan bajaradi (xavfsiz sinash uchun BEGIN ... ROLLBACK kerak)"
    answer: 3
    explain: "ANALYZE parametri so'rovni haqiqatan bajaradi, faqat natija qatorlarini tashlaydi; DELETE, UPDATE, INSERT, MERGE kabi yon ta'sirlar sodir bo'ladi. Oddiy EXPLAIN esa faqat rejalaydi. Shuning uchun ANALYZE'ni yozuvchi buyruqlarda tranzaksiya ichida, ROLLBACK bilan ishlating."
  - q: "Hash Join (cost=29.50..602.46) ning ostida tashqi tomonda Seq Scan on orders (cost=0.00..569.00), ichki tomonda Hash (cost=17.00..17.00). Hash Join'ning startup cost'i nega 0.00 emas?"
    options:
      - "Join'ning ichki tomoni hash jadvalga to'liq yig'ilmaguncha birinchi qator chiqmaydi: startup cost kamida Hash tugunining total cost'i (17.00)"
      - "Planner har join'ga qat'iy 29.50 qo'shadi"
      - "Seq Scan'ning startup cost'i 0.00, demak Hash Join'niki ham 0.00 bo'lishi kerak va bu xato"
      - "Startup cost join shartining murakkabligiga bog'liq, hash jadvalga emas"
    answer: 0
    explain: "Hash Join avval ichki kirishni hash jadvalga to'liq o'qiydi, shundan keyingina tashqi qatorlarni tekshira boshlaydi. Shuning uchun startup cost ichki tomonning total cost'ini (17.00) va hash qurish xarajatini o'z ichiga oladi. Ota tugunning startup cost'i bolalarning startup cost'lariga teng degan tasavvur noto'g'ri: u tugun turiga bog'liq."
  - q: "Ikki xil so'rovning reja cost'lari: A so'rov 1200, B so'rov 9500. Xulosa qaysi biri to'g'ri?"
    options:
      - "A so'rov B'dan 8 baravar tezroq ishlaydi"
      - "A 1200 millisekund, B 9500 millisekund ishlaydi"
      - "Cost o'zboshimcha birlikda: ularni bir so'rovning muqobil rejalarini solishtirish uchun ishlatamiz, ikki turli so'rovning tezligini solishtirish uchun emas"
      - "Cost 1000 dan oshsa, so'rov sekin hisoblanadi va indeks kerak"
    answer: 2
    explain: "Cost planner'ning ichki baholash birligi (an'anaviy ravishda sahifani o'qish narxi, seq_page_cost = 1.0). U millisekundga teng emas va turli so'rovlar orasida tezlikni bildirmaydi: u planner'ga bir so'rovning muqobil rejalaridan eng arzonini tanlashga yordam beradi. Cost'ning mutlaq chegarasi ham yo'q."
  - q: "EXPLAIN (VERBOSE) select id, amount from orders where id < 5 rejasida width=10, oddiy select * ning width'i esa 23. Nega?"
    options:
      - "width tugun chiqaradigan ustunlarning o'rtacha baytlari yig'indisi: kamroq ustun chiqsa, width ham kichik"
      - "width jadvalning diskdagi sahifa kengligi, u har so'rovda o'zgarmaydi"
      - "width tugun skanerlaydigan qatorlar soniga bog'liq"
      - "width faqat indeksli rejalarda o'zgaradi"
    answer: 0
    explain: "width tugun chiqaradigan qatorning o'rtacha kengligi, baytlarda. U pg_stats.avg_width va tur o'lchamlaridan hisoblanadi va faqat chiqariladigan ustunlarga bog'liq (VERBOSE Output ro'yxatini ko'rsatadi). Kengroq width ota tugunlarda sort va hash xotirasi bahosiga ta'sir qiladi."
task:
  title: "Reja xulosasini oluvchi funksiya"
  prompt: |
    Boshlang'ich kod `orders` jadvalini yaratadi va `plan_summary(q text)` funksiyasini beradi: u so'rovni `EXPLAIN (FORMAT JSON)` bilan rejalab, eng yuqori tugun haqida `node_type`, `startup_cost`, `total_cost`, `plan_rows`, `plan_width` qaytaradi. Funksiyada ikkita xato bor: `total_cost` ustuniga noto'g'ri JSON kaliti o'qilgan va `plan_rows` bilan `plan_width` almashib qolgan.

    Funksiyani `create or replace function` bilan to'g'rilang. Tekshiruv `select * from orders` va filtrli so'rovda funksiyani chaqiradi, natijani `pg_class` dagi `relpages` va `reltuples` bilan hamda `seq_page_cost`, `cpu_tuple_cost` sozlamalari bilan solishtiradi.
  lang: sql
  starter: |
    create table orders (
      id int primary key,
      customer_id int not null,
      status text not null,
      amount numeric(10,2) not null
    );
    insert into orders
    select g, g % 1000 + 1,
           case when g % 20 = 0 then 'cancelled' when g % 4 = 0 then 'new' else 'paid' end,
           (g % 500) + 0.50
    from generate_series(1, 20000) g;
    analyze orders;

    create function plan_summary(q text)
    returns table (node_type text, startup_cost numeric, total_cost numeric, plan_rows numeric, plan_width int)
    language plpgsql as $$
    declare
      j json;
    begin
      execute 'explain (format json) ' || q into j;
      return query select
        j->0->'Plan'->>'Node Type',
        (j->0->'Plan'->>'Startup Cost')::numeric,
        (j->0->'Plan'->>'Startup Cost')::numeric,
        (j->0->'Plan'->>'Plan Width')::numeric,
        (j->0->'Plan'->>'Plan Rows')::int;
    end $$;

    select * from plan_summary('select * from orders');
  solution: |
    create table orders (
      id int primary key,
      customer_id int not null,
      status text not null,
      amount numeric(10,2) not null
    );
    insert into orders
    select g, g % 1000 + 1,
           case when g % 20 = 0 then 'cancelled' when g % 4 = 0 then 'new' else 'paid' end,
           (g % 500) + 0.50
    from generate_series(1, 20000) g;
    analyze orders;

    create function plan_summary(q text)
    returns table (node_type text, startup_cost numeric, total_cost numeric, plan_rows numeric, plan_width int)
    language plpgsql as $$
    declare
      j json;
    begin
      execute 'explain (format json) ' || q into j;
      return query select
        j->0->'Plan'->>'Node Type',
        (j->0->'Plan'->>'Startup Cost')::numeric,
        (j->0->'Plan'->>'Total Cost')::numeric,
        (j->0->'Plan'->>'Plan Rows')::numeric,
        (j->0->'Plan'->>'Plan Width')::int;
    end $$;

    select * from plan_summary('select * from orders');
  solutionNotes: |
    - `EXPLAIN (FORMAT JSON)` natijasi bitta `json` qiymat: massiv, uning `0` elementida `Plan` obyekti. Tugun maydonlari `Node Type`, `Startup Cost`, `Total Cost`, `Plan Rows`, `Plan Width` kalitlarida.
    - Starter `Total Cost` o'rniga `Startup Cost` ni ikki marta o'qiydi: oddiy `Seq Scan` da startup cost 0 bo'lgani uchun xato birinchi qarashda sezilmaydi, lekin total cost formulasi (`relpages * seq_page_cost + reltuples * cpu_tuple_cost`) bilan solishtirilganda ochiladi.
    - `Plan Rows` va `Plan Width` o'rni almashgan edi; ustun turlari (`numeric`, `int`) ham shunga mos qaytarilishi kerak.
    - Funksiya `EXPLAIN` ni `EXECUTE` bilan dinamik bajaradi, shuning uchun u so'rovni bajarmaydi, faqat rejalaydi.
  checklist:
    - "node_type eng yuqori tugun turini qaytaradi (Seq Scan)"
    - "total_cost JSON'ning Total Cost kalitidan o'qiladi"
    - "plan_rows va plan_width o'z o'rnida"
    - "select * from orders uchun total_cost relpages va reltuples formulasi bilan mos"
---

## Muammo

Ilovada buyurtmalar ro'yxati sahifasi sekinlashdi. Hamkasbingiz "EXPLAIN qilib ko'ring" deydi, siz so'rovni yuborasiz va o'ndan ortiq qatorli matn olasiz: `Seq Scan on orders (cost=0.00..569.00 rows=6000 width=23)`. Nechta son bor, qaysi biri muhim, qaysi biri vaqt, qaysi biri xotira? `cost=0.00..569.00` millisekundmi? `rows=6000` jadvalda shuncha qator bormi yoki so'rov shuncha qaytaradimi? Nega ba'zi tugunlar boshida `0.00` bilan, ba'zilari katta son bilan boshlanadi?

Reja o'qishni bilmasdan sekin so'rovni tuzatib bo'lmaydi: indeks yetishmayaptimi, statistika eskirganmi, join noto'g'ri tartibdami, buni aynan reja ko'rsatadi. Bu dars 6-modulning boshlanishi: avval planner tuzgan rejani to'g'ri o'qishni o'rganamiz, keyingi darslarda bu sonlar qayerdan kelishini (cost modeli, statistika, selectivity) va qanday tekshirishni ko'ramiz.

## Asosiy g'oya

### Reja tugunlar daraxti

Planner (2-darsda ko'rgan bosqich) so'rovdan reja daraxtini quradi. Pastki tugunlar jadvaldan qator oladi (`Seq Scan`, `Index Scan`, `Bitmap Heap Scan`), yuqoridagilar ularni qayta ishlaydi: `Hash Join`, `Sort`, `Aggregate`, `Limit`. `EXPLAIN` har tugun uchun bitta asosiy qator chiqaradi, bolalar `->` bilan va chuqurroq chekinish bilan ko'rsatiladi. Eng yuqori tugun rejaning ildizi, uning cost'i butun reja narxi: aynan shu sonni planner minimallashtiradi.

Reja yuqoridan pastga yoziladi, lekin ma'lumot pastdan yuqoriga oqadi: ota tugun bolasidan qator so'raydi, bola esa o'z bolalaridan (executor modeli 63-darsda). Shuning uchun o'qishni eng ichkaridagi, eng chuqur chekingan tugundan boshlang va qatorlar yuqoriga qanday ko'tarilishini kuzating. Bir darajadagi ikki bola (masalan `Hash Join` ning ikki tomoni) ota uchun alohida kirish.

### Har qatordagi to'rt son

Tugun qatorida qavs ichida to'rt qiymat turadi:

- `cost=A..B`: `A` startup cost, `B` total cost. Startup cost birinchi qatorni berishdan oldingi ish: `Sort` hamma kirishni saralaguncha, `Hash` jadval qurilguncha hech narsa bermaydi. Total cost tugun oxirigacha ishlaganda to'liq narx. `Seq Scan` odatda `0.00` bilan boshlanadi, chunki birinchi qatorni darhol bera oladi.
- `rows`: tugun **chiqaradigan** qatorlar soni. U skanerlangan qatorlar soni emas: `WHERE` bilan filtrlangan tugunda `rows` filtrdan keyingi miqdor.
- `width`: chiqariladigan qatorning o'rtacha kengligi, baytlarda.

Cost birligi o'zboshimcha. An'anaviy ravishda u bitta ketma-ket sahifani o'qish narxi: `seq_page_cost` default 1.0, qolgan cost parametrlari unga nisbatan beriladi (`random_page_cost` 4.0, `cpu_tuple_cost` 0.01, `cpu_operator_cost` 0.0025; hammasi `config.sgml` dagi default'lar, 52-darsda batafsil). Demak cost millisekund emas va ikki turli so'rovning cost'ini tezlik sifatida solishtirib bo'lmaydi: u bir so'rovning muqobil rejalarini taqqoslash uchun. Cost faqat planner e'tibor beradigan narsani hisoblaydi: natijani matnga aylantirish va tarmoq orqali yuborish unga kirmaydi, chunki ularni reja o'zgartira olmaydi.

Ota tugunning cost'i bolalarinikini ichiga oladi. Shuning uchun ildiz cost'i har doim barcha tugunlar cost'ining yig'indisini aks ettiradi va uni qismlarga ajratish uchun ota cost'idan bola cost'ini ayirib, tugunning o'z hissasini topasiz.

### Qo'shimcha qatorlar: Filter va Index Cond

Tugun ostidagi chekingan qatorlar uning xossalari. Eng ko'p uchraydiganlari:

- `Filter: (status = 'new'::text)`: shart tugun qatorni skanerlab bo'lgandan keyin tekshiriladi va o'tmaganlari tashlanadi. Qator baribir o'qilgan, shuning uchun filtr o'qish narxini kamaytirmaydi, faqat chiqishni va CPU narxini o'zgartiradi.
- `Index Cond: (id = 100)`: shart indeksning o'zida qo'llanadi, indeks faqat mos qatorlarni topadi. Aynan shu o'qiladigan qatorlar sonini kamaytiradi.
- `Hash Cond`, `Sort Key`, `Recheck Cond`: join, saralash va bitmap tugunlarining shartlari va kalitlari.

`Filter` va `Index Cond` farqi reja o'qishdagi birinchi muhim ko'nikma: ustun indeksda bor, lekin shart `Filter` da turibdi, demak indeks shart uchun ishlatilmayapti.

## Chuqurroq: cost qanday chiqadi va LIMIT nima qiladi

Eng sodda holatda seq scan'ning total cost'ini qo'lda hisoblash mumkin: jadvaldagi sahifalar soni (`pg_class.relpages`) ni `seq_page_cost` ga, qatorlar soni (`reltuples`) ni `cpu_tuple_cost` ga ko'paytirib qo'shamiz. Hujjatdagi misol: 345 sahifa va 10000 qator uchun 345 * 1.0 + 10000 * 0.01 = 445. `WHERE` sharti qo'shilsa, har qatorda shart tekshiriladi va narxga `qatorlar * cpu_operator_cost` qo'shiladi (hujjat shu formulani aytadi; laboratoriyada raqamini ko'ramiz). Murakkabroq tugunlar (indeks, join, sort) uchun formulalar `costsize.c` da, bu 52-darsning mavzusi.

`LIMIT` cost'ni o'zgartiradi. Planner ma'lumotni bolasining startup va total cost'i orasida chiziqli deb hisoblaydi. `Limit` 10 qator so'rasa, u bola ishining faqat shu ulushini to'laydi: `startup + (total - startup) * 10 / rows`. Saralash kerak bo'lgan tugun (`Sort`) startup cost'i yuqori, shuning uchun uning ustidagi `Limit` ham yuqori startup bilan boshlanadi, total esa unga deyarli teng. Indeks orqali tartiblangan skan esa startup'i past, shuning uchun `ORDER BY ... LIMIT` indeks bilan juda arzon bo'lishi mumkin. Hujjat shu printsipni ham aytadi: `EXISTS` ichidagi subquery'da yoki `LIMIT` bilan planner total emas, startup cost'i kichik rejani afzal ko'rishi mumkin, chunki executor birinchi qatorlardan keyin to'xtaydi.

`rows` bahosi ham ota-bola zanjirida o'zgaradi: join natija qatorlari sonini ikki tomondan va join shartining selectivity'sidan chiqaradi. Birinchi tugundagi xato yuqoridagilarning hammasiga o'tadi: shuning uchun rejadagi eng muhim tekshiruv "rows haqiqatga yaqinmi" (51-dars).

### EXPLAIN parametrlari

`EXPLAIN (opsiya, ...) so'rov` ko'rinishida opsiyalar beriladi. Bu darsda kerak bo'ladiganlari:

- `VERBOSE`: har tugun chiqaradigan ustunlar ro'yxati (`Output:`), jadval nomlari sxema bilan, o'zgaruvchilar alias bilan.
- `COSTS OFF`: cost, rows va width'ni yashiradi. Faqat rejaning shaklini ko'rsatish yoki testda taqqoslash uchun qulay.
- `SETTINGS`: default'dan farqli bo'lgan planner sozlamalari (masalan `enable_seqscan = off`) rejaga yoziladi. Kimdir sozlamani sessiyada o'zgartirgan bo'lsa, reja shuni ochib beradi.
- `FORMAT JSON` (yoki `XML`, `YAML`): bir xil ma'lumot, dastur o'qishi uchun qulay shaklda. Biz laboratoriyada uni funksiya ichida ishlatamiz.
- `GENERIC_PLAN`: `$1` kabi parametrli so'rovni parametr qiymatsiz rejalash (62-darsda).
- `ANALYZE`, `BUFFERS`: haqiqiy bajarish va buffer hisobi, 51-darsda.

Muhim qoida: oddiy `EXPLAIN` so'rovni bajarmaydi. U faqat parse, analyze, rewrite va plan bosqichlarini o'tadi va rejani ko'rsatadi. `INSERT`, `UPDATE`, `DELETE`, `MERGE`, `CREATE TABLE AS` va `EXECUTE` ham rejalanadi, lekin hech narsa o'zgarmaydi. `ANALYZE` opsiyasi esa so'rovni haqiqatan bajaradi, shuning uchun yozuvchi buyruqlarda `BEGIN ... ROLLBACK` ichida ishlatiladi.

## Misol: reja va cost'ni laboratoriyada o'qiymiz

Buyurtmalar jadvali: 30000 qator, `status` bo'yicha deterministik taqsimot (har 20-chi qator `cancelled`, har 4-chi `new`, qolgani `paid`) va 1000 mijoz. Avval jadval o'lchamini va eng oddiy rejalarni ko'ramiz.

```pg run
create table customers (id int primary key, name text not null, city text not null);
insert into customers
select g, 'mijoz ' || g, (array['Toshkent','Samarqand','Buxoro','Namangan','Andijon'])[g % 5 + 1]
from generate_series(1, 1000) g;

create table orders (
  id int primary key,
  customer_id int not null,
  status text not null,
  amount numeric(10,2) not null,
  created_at date not null
);
insert into orders
select g, g % 1000 + 1,
       case when g % 20 = 0 then 'cancelled' when g % 4 = 0 then 'new' else 'paid' end,
       (g % 500) + 0.50,
       date '2025-01-01' + (g % 365)
from generate_series(1, 30000) g;

analyze customers;
analyze orders;

select relname, relpages, reltuples from pg_class where relname in ('orders', 'customers') order by relname;

select relpages * 1.0 + reltuples * 0.01 as seq_scan_cost
from pg_class where relname = 'orders';

explain select * from orders;

explain select * from orders where status = 'new';

explain select * from orders where id = 100;
```

```text
 relname   | relpages | reltuples
-----------+----------+-----------
 customers | 7        | 1000
 orders    | 194      | 30000
(2 rows)

 seq_scan_cost
---------------
 494
(1 row)

Seq Scan on orders  (cost=0.00..494.00 rows=30000 width=23)

Seq Scan on orders  (cost=0.00..569.00 rows=6000 width=23)
  Filter: (status = 'new'::text)

Index Scan using orders_pkey on orders  (cost=0.29..8.30 rows=1 width=23)
  Index Cond: (id = 100)
```

Birinchi so'rov jadval 194 sahifa va 30000 qatordan iborat ekanini ko'rsatadi. 194 * 1.0 + 30000 * 0.01 = 494, va `Seq Scan` ning total cost'i aynan shu: reja `pg_class` dagi ikki sondan chiqqan. `width=23` bitta qatorning o'rtacha kengligi.

Filtrli so'rovda cost 494 dan 569 ga o'sdi. Ayirma 75 = 30000 * 0.0025, ya'ni har qatorda shartni tekshirish uchun `cpu_operator_cost`. Skanerlanadigan qatorlar baribir 30000 ta, `rows=6000` esa filtrdan o'tadigan qatorlar bahosi: haqiqatda ham 6000 qator `new` (har 4-chi 7500 ta, ulardan 1500 tasi har 20-chi, ya'ni `cancelled`). Baho aniq chiqdi, chunki jadval 30000 qatordan oshmaydi va `ANALYZE` uni to'liq o'qidi (katta jadvalda tanlama bo'ladi va baho har safar biroz farq qiladi, 53-darsda). Uchinchi so'rovda `Index Cond` bor: indeks bitta qatorni topadi va cost 8.30 ga tushdi, `Seq Scan` ning 494 siga nisbatan ancha kichik.

Endi startup va total farqi, `LIMIT` va join.

```pg run
create table customers (id int primary key, name text not null, city text not null);
insert into customers
select g, 'mijoz ' || g, (array['Toshkent','Samarqand','Buxoro','Namangan','Andijon'])[g % 5 + 1]
from generate_series(1, 1000) g;

create table orders (
  id int primary key,
  customer_id int not null,
  status text not null,
  amount numeric(10,2) not null,
  created_at date not null
);
insert into orders
select g, g % 1000 + 1,
       case when g % 20 = 0 then 'cancelled' when g % 4 = 0 then 'new' else 'paid' end,
       (g % 500) + 0.50,
       date '2025-01-01' + (g % 365)
from generate_series(1, 30000) g;

analyze customers;
analyze orders;

explain select * from orders order by amount;

explain select * from orders order by amount limit 10;

explain
select o.id, c.name
from orders o join customers c on c.id = o.customer_id
where o.status = 'cancelled';
```

```text
Sort  (cost=2724.90..2799.90 rows=30000 width=23)
  Sort Key: amount
  ->  Seq Scan on orders  (cost=0.00..494.00 rows=30000 width=23)

Limit  (cost=1142.29..1142.31 rows=10 width=23)
  ->  Sort  (cost=1142.29..1217.29 rows=30000 width=23)
        Sort Key: amount
        ->  Seq Scan on orders  (cost=0.00..494.00 rows=30000 width=23)

Hash Join  (cost=29.50..602.46 rows=1500 width=13)
  Hash Cond: (o.customer_id = c.id)
  ->  Seq Scan on orders o  (cost=0.00..569.00 rows=1500 width=8)
        Filter: (status = 'cancelled'::text)
  ->  Hash  (cost=17.00..17.00 rows=1000 width=13)
        ->  Seq Scan on customers c  (cost=0.00..17.00 rows=1000 width=13)
```

`Sort` ning startup cost'i 2724.90, total 2799.90: u hamma 30000 qatorni saralamaguncha bitta ham qator bermaydi. Uning ostidagi `Seq Scan` 494 da tugaydi, saralashning o'zi yana 2230.90 birlik oladi. `LIMIT 10` qo'shilganda `Sort` ning o'zi arzonroq rejalangan (startup 1142.29): planner faqat eng kichik 10 qatorni ushlab turadigan saralashni (top-N) hisoblaydi va hamma qatorni to'liq saralamaydi. `Limit` ning total cost'i 1142.31: startup 1142.29 ga `(1217.29 - 1142.29) * 10 / 30000 = 0.025` qo'shilgan. Birinchi 10 qatorni olish uchun kirishni to'liq o'qish kerak, lekin qolgan chiqarish ishining deyarli hammasi hech qachon bajarilmaydi.

Join rejasida daraxt shakli ko'rinadi: `Hash Join` ning ikki bolasi bor. Pastdagi (ichki) tomon `Hash` tugunining ostidagi `customers` skani, yuqoridagi tomon filtrlangan `orders`. Hash Join'ning startup cost'i 29.50: u `Hash` tugunining total cost'idan (17.00) kam bo'la olmaydi, chunki hash jadval to'liq qurilmaguncha birinchi qator chiqmaydi. Join natijasi `rows=1500` va `width=13`. `orders` tomonida `width=8`: join faqat `id` va `customer_id` ni talab qiladi, qolgan ustunlar daraxtga ko'tarilmaydi. Mijoz tomonida `width=13`: `id` va `name`. Ya'ni width tugunning ustida turadigan tugunlarga kerak bo'lgan ustunlar yig'indisi, jadvalning to'liq qatori emas.

Endi `VERBOSE`, `COSTS OFF` va EXPLAIN so'rovni bajarmasligi. Ikkinchisini isbotlash uchun chaqirilganini NOTICE bilan bildiradigan funksiya yozamiz.

```pg run
create table orders (
  id int primary key,
  customer_id int not null,
  status text not null,
  amount numeric(10,2) not null,
  created_at date not null
);
insert into orders
select g, g % 1000 + 1,
       case when g % 20 = 0 then 'cancelled' when g % 4 = 0 then 'new' else 'paid' end,
       (g % 500) + 0.50,
       date '2025-01-01' + (g % 365)
from generate_series(1, 30000) g;
analyze orders;

select attname, avg_width from pg_stats where tablename = 'orders' order by attname;

explain (verbose) select id, amount from orders where id < 5;

explain (costs off) select id, amount from orders where id < 5 order by amount;

create function noisy(int) returns int language plpgsql volatile as $$
begin
  raise notice 'noisy chaqirildi: %', $1;
  return $1;
end $$;

explain select noisy(7);

select noisy(7);
```

```text
 attname     | avg_width
-------------+-----------
 amount      | 6
 created_at  | 4
 customer_id | 4
 id          | 4
 status      | 5
(5 rows)

Index Scan using orders_pkey on public.orders  (cost=0.29..8.36 rows=4 width=10)
  Output: id, amount
  Index Cond: (orders.id < 5)

Sort
  Sort Key: amount
  ->  Index Scan using orders_pkey on orders
        Index Cond: (id < 5)

Result  (cost=0.00..0.26 rows=1 width=4)

NOTICE: noisy chaqirildi: 7

 noisy
-------
 7
(1 row)
```

`VERBOSE` rejaga `Output: id, amount` qatorini va `public.orders` kabi sxemali nomni qo'shdi; `width=10` aynan shu ikki ustunning `pg_stats.avg_width` yig'indisi (`id` 4 + `amount` 6), `select *` dagi 23 emas: 4 + 4 + 5 + 6 + 4 = 23, ya'ni beshta ustunning hammasi. `COSTS OFF` faqat tuzilishni qoldirdi, `Index Cond` bilan `Sort` ning joylashuvi o'qiladi. Oxirgi ikki buyruq farqni ko'rsatadi: `explain select noisy(7)` NOTICE chiqarmadi (funksiya chaqirilmadi, faqat reja tuzildi), oddiy `select noisy(7)` esa chaqirdi.

### Mashq: reja xulosasini oluvchi funksiya

Starter jadvalni yaratadi va `plan_summary` funksiyasini beradi. U so'rovni `EXPLAIN (FORMAT JSON)` bilan rejalab, ildiz tugun haqida beshta qiymat qaytarishi kerak, lekin ikkita xato bor. Funksiyani `create or replace function` bilan to'g'rilang.

```pg run
create table orders (
  id int primary key,
  customer_id int not null,
  status text not null,
  amount numeric(10,2) not null
);
insert into orders
select g, g % 1000 + 1,
       case when g % 20 = 0 then 'cancelled' when g % 4 = 0 then 'new' else 'paid' end,
       (g % 500) + 0.50
from generate_series(1, 20000) g;
analyze orders;

create function plan_summary(q text)
returns table (node_type text, startup_cost numeric, total_cost numeric, plan_rows numeric, plan_width int)
language plpgsql as $$
declare
  j json;
begin
  execute 'explain (format json) ' || q into j;
  return query select
    j->0->'Plan'->>'Node Type',
    (j->0->'Plan'->>'Startup Cost')::numeric,
    (j->0->'Plan'->>'Startup Cost')::numeric,
    (j->0->'Plan'->>'Plan Width')::numeric,
    (j->0->'Plan'->>'Plan Rows')::int;
end $$;

select * from plan_summary('select * from orders');
```

```pg test
select 'node_type Seq Scan' as test,
       (select node_type from plan_summary('select * from orders')) = 'Seq Scan' as ok;
select 'total_cost relpages va reltuples formulasi bilan teng' as test,
       (select total_cost from plan_summary('select * from orders')) =
       (select relpages * current_setting('seq_page_cost')::numeric + reltuples * current_setting('cpu_tuple_cost')::numeric
        from pg_class where relname = 'orders') as ok;
select 'plan_rows reltuples ga teng' as test,
       (select plan_rows from plan_summary('select * from orders')) = (select reltuples from pg_class where relname = 'orders') as ok;
select 'plan_width musbat va ustunlar kengligiga mos' as test,
       (select plan_width from plan_summary('select * from orders')) between 10 and 40 as ok;
select 'filtrli so''rovda plan_rows jadvaldan kam' as test,
       (select plan_rows from plan_summary('select * from orders where status = ''cancelled''')) < 20000 as ok;
```

## Qachon qo'llamaslik kerak

- Cost'ni vaqt deb o'qimang. `cost=0.00..569.00` 569 millisekund ham, 569 sahifa ham emas: u planner'ning ichki bahosi. Ikki turli so'rovni cost bo'yicha solishtirish ma'noga ega emas, bir so'rovning ikki rejasini solishtirish esa ma'noga ega (`enable_*` bilan muqobilni majburlab ko'rish 52 va 56-darslarda). Haqiqiy vaqt uchun `EXPLAIN ANALYZE` kerak.
- Cost'ning mutlaq "yomon" chegarasi yo'q. "1000 dan katta cost sekin" degan qoida noto'g'ri: katta jadvaldan hamma qatorni o'qish kerak bo'lsa, shunday cost to'g'ri va indeks yordam bermaydi.
- Bo'sh yoki tasodifiy test bazasidagi reja production'dagidan farq qiladi. Reja statistika va jadval hajmiga tayanadi: 100 qatorli jadvalda planner doim `Seq Scan` tanlaydi va indeksli reja ko'rinmaydi. Reja bo'yicha xulosa chiqarishdan oldin ma'lumot hajmi va `ANALYZE` real bazaga yaqinligini tekshiring.
- Oddiy `EXPLAIN` faqat reja, ya'ni tezlikning kafolati emas. Rejada "Index Scan" ko'rinishi so'rov tez ishlashini bildirmaydi: baho noto'g'ri bo'lishi mumkin va buni faqat haqiqiy sonlar (51-dars) ochadi.
- Parametrli so'rovni (`$1`) oddiy `EXPLAIN` da rejalab bo'lmaydi: qiymatni o'zingiz qo'ying yoki `GENERIC_PLAN` ishlating. Ilova yuboradigan rejani aniq ko'rish uchun `auto_explain` yaxshiroq (64-darsda).

## Production'da

- Sekin so'rovni topish uchun `pg_stat_statements` (64-darsda), keyin shu so'rovni production'ga yaqin ma'lumotda `EXPLAIN` qiling. Ko'rilgan reja `ANALYZE` qilingan jadvalga tegishli bo'lishi shart.
- Rejani saqlab qo'yganda `EXPLAIN (SETTINGS)` ishlating: sozlamalari yozilgan reja keyin qayta tiklanadi va kimdir `enable_*` ni sessiyada o'zgartirgani ko'rinadi.
- Ildiz cost'ini emas, tugunlarni o'qing: qaysi tugunning cost'i eng ko'p hissa qo'shadi (ota cost'idan bolalarnikini ayiring), qaysi tugunda `rows` baho shubhali, qayerda `Filter` indeks ishlashi kerak bo'lgan shartni ushlab turibdi.
- Rejani dasturda tahlil qilish kerak bo'lsa, `FORMAT JSON` ni funksiya ichida `EXECUTE` bilan oling (mashqdagidek), matnni regex bilan parse qilmang.
- `EXPLAIN` hech narsa bajarmaydi, lekin `EXPLAIN ANALYZE` yozuvchi buyruqni haqiqatan bajaradi: production'da faqat `BEGIN ... ROLLBACK` ichida ishlating (51-dars).

## Xulosa

- Reja daraxt: pastki tugunlar qator oladi, yuqoridagilar ularni qayta ishlaydi; ma'lumot pastdan yuqoriga oqadi, ildiz cost'i butun reja narxi.
- Har tugunda `cost=startup..total`, `rows` (tugun chiqaradigan qatorlar) va `width` (o'rtacha qator bo'yi, bayt). Ota tugun cost'i bolalarniki bilan birga hisoblanadi.
- Cost o'zboshimcha birlikda va millisekund emas: u bir so'rovning muqobil rejalarini solishtirish uchun. `LIMIT` startup va total orasida interpolyatsiya qiladi.
- `Filter` shart qatorni o'qigandan keyin tekshiradi, `Index Cond` o'qiladigan qatorlarni kamaytiradi: shart qaysi qatorda turgani indeks ishlayotganini ko'rsatadi.
- Oddiy `EXPLAIN` so'rovni bajarmaydi; `VERBOSE`, `COSTS OFF`, `SETTINGS`, `FORMAT JSON` rejani kerakli shaklda beradi.
- Keyingi dars: `EXPLAIN ANALYZE` va `BUFFERS`: bahoni haqiqiy qator soni, vaqt va buffer sarfi bilan solishtirish.
