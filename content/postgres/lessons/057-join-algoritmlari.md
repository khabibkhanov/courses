---
n: 57
slug: join-algoritmlari
title: "Join algoritmlari: nested loop, hash join, merge join"
summary: "Planner ikki jadvalni birlashtirishning uch strategiyasidan birini tanlaydi. Nested loop: tashqi jadvalning har qatori uchun ichki jadval skan qilinadi (ichkida indeks yoki Memoize bo'lsa arzon, kam tashqi qator uchun). Hash join: kichik tomondan hash jadval, katta tomon unga qarab tekshiriladi (work_mem yetmasa Batches ortadi). Merge join: ikki tomon join kaliti bo'yicha tartiblangan va birgalikda o'qiladi. Qaysi biri, qachon va nega: narx, selectivity va indeks bilan."
duration: 55
sources:
  - id: pg-planner
    note: "Planner/Optimizer: uch join strategiyasining ta'rifi (nested loop, merge join, hash join) va qaysi biri uchun qanday tartiblash yoki indeks kerakligi; src/backend/optimizer/README dagi inner va outer tushunchasi (hash join'da inner avval hash jadvalga yig'iladi)"
  - id: rogov
    note: "Kitobdagi join usullari bo'limi fon sifatida: har usulning ishlash mexanikasi; bu darsdagi barcha plan, narx va Batches raqamlari PostgreSQL 19 hujjati, manba kodi va laboratoriya bilan qayta tekshirilgan"
  - id: winand
    note: "Kitobning join'lar haqidagi qismi: nested loop, hash va sort merge usullarining qachon yutishi haqidagi umumiy g'oya, ichki tomondagi indeksning ahamiyati"
quiz:
  - q: "EXPLAIN'da Nested Loop ostida ikkita child bor: tepadagisi Index Scan (3 qator), pastdagisi Bitmap Heap Scan (loops=3). Bu nimani bildiradi?"
    options:
      - "Planner ikkala jadvalni parallel skan qiladi, 3 ta worker ishlaydi"
      - "Ichki skan tashqi jadvalning har qatori uchun, jami 3 marta bajarildi"
      - "Tashqi skan ichki jadvalning har bir topilgan qatori uchun 3 marta yurdi"
      - "Hash jadval 3 ta batch'ga bo'lingan va har biri alohida skan qilingan"
    answer: 1
    explain: "Nested Loop'da birinchi child tashqi (outer), ikkinchisi ichki (inner). Ichki skan tashqi jadvalning har qatori uchun bajariladi, EXPLAIN ANALYZE buni ichki tugundagi loops bilan ko'rsatadi. 3 qator tashqi tomondan chiqqani uchun ichki skan 3 marta ishlagan va har safar shu qator qiymati (c.id) bilan indeksga qaragan."
  - q: "Hash join'da Hash tuguni qaysi tomondan quriladi va nima uchun?"
    options:
      - "Ichki tomondan: planner odatda kichik kirishni hashga yig'adi"
      - "FROM'da birinchi yozilgan jadvaldan: tartibni so'rov matni belgilaydi"
      - "Ikkala tomondan: har biriga alohida hash jadval qurilib, solishtiriladi"
      - "Katta jadvaldan: kichik jadval qatorlari unda tezroq qidirib topiladi"
    answer: 0
    explain: "Hash join avval inner tomon qatorlarini join kaliti bo'yicha xotiradagi hash jadvalga yozadi, keyin outer tomonni skan qilib har qator uchun jadvaldan mos qatorni qidiradi. Hash jadval xotirada joylashishi kerak, shuning uchun kichik tomon afzal. Laboratoriyada Hash tuguni 1000 qatorli customers ustida qurildi."
  - q: "work_mem 64kB qilinganda hash join Batches: 1 o'rniga Batches: 8 ko'rsatdi va Memory Usage 675kB dan 84kB ga tushdi. Bu nimani bildiradi?"
    options:
      - "Hash join xotira yetmagach to'xtatilib, merge join bilan almashtirilgan"
      - "Statistika xato bo'lib, planner qatorlarni 8 marta kam baholaganini"
      - "Hash jadval sig'madi: batch'larga bo'linib, vaqtinchalik faylga yozildi"
      - "work_mem o'zgargach, ANALYZE ishga tushib, jadval 8 qismga bo'linganini"
    answer: 2
    explain: "Hash jadval work_mem * hash_mem_multiplier chegarasiga sig'masa, join qatorlarni kalit xeshi bo'yicha batch'larga bo'ladi va ularni diskdagi vaqtinchalik fayllarga yozadi, keyin birma-bir qayta ishlaydi. Natija o'zgarmaydi, lekin ko'proq I/O: laboratoriyada ham narx ham ijro vaqti oshdi."
  - q: "WHERE o.total < c.id (tengsizlik, tenglik yo'q) bilan join qilinganda qaysi algoritm ishlatilishi mumkin?"
    options:
      - "Hash join: hash jadval kalitlar bo'yicha oraliqni ham qidira oladi"
      - "Merge join: tartiblangan oqimlarda `<` sharti ham xuddi shunday ishlaydi"
      - "Hash va merge ikkalasi: planner narxga qarab ulardan birini tanlaydi"
      - "Nested loop: hash va merge join'ga tenglik sharti kerak bo'ladi"
    answer: 3
    explain: "Hash join kalit bo'yicha jadvalda qidiradi, merge join esa tartiblangan oqimlarni sinxron o'qiydi: ikkalasi ham tenglik shartini talab qiladi. Boshqa join shartlari uchun faqat nested loop ishlaydi. Shuning uchun tengsizlik bilan katta jadvallarni birlashtirish qimmat."
  - q: "customers (1000 qator) va orders (20000 qator, customer_id uchun indeks yo'q) join qilinadi, customers dan faqat id <= 3 olinadi. Indeks qo'shilgach reja Hash Join (448.09) dan Nested Loop (188.74) ga o'tdi. Nima uchun?"
    options:
      - "Nested loop istalgan hajmdagi jadvallarda hash join'dan arzon bo'ladi"
      - "Tashqi tomon 3 qator: indeks bilan 3 ta qidiruv butun orders'dan arzon"
      - "Yangi indeks hash jadval o'rnini bosib, hash join'ni keraksiz qiladi"
      - "Indeks yaratilgach, work_mem'dan ko'proq qismi nested loop'ga ajratildi"
    answer: 1
    explain: "Nested loop narxi: tashqi skan + tashqi qatorlar soni * ichki skan narxi. Tashqi tomon 3 qator bo'lsa va ichkida indeks bo'lsa, bu 3 * ~60 ga yaqin. Hash join esa orders'ni to'liq skan qilishi (387) kerak. Indeks bo'lmaganda nested loop ichki Seq Scan'ni 3 marta bajarar edi."
  - q: "Merge join qachon ayniqsa foydali bo'ladi?"
    options:
      - "Ikkala tomon join kaliti bo'yicha tartiblangan yoki natija shunday kerak"
      - "Istalgan join'da: ikkala tomonni bir marta o'qigani uchun u eng arzon bo'ladi"
      - "Ikkala jadval kichik bo'lib, hash jadval ham xotiraga bemalol sig'adigan bo'lsa"
      - "LEFT JOIN yozilganda, chunki hash join tashqi join'larni bajara olmaydigan holda"
    answer: 0
    explain: "Merge join har ikki tomonni bir marta o'qiydi, lekin ikkalasi tartiblangan bo'lishi kerak. Tartiblangan oqimni indeks bersa qo'shimcha Sort kerak emas va natija ham join kaliti bo'yicha tartiblangan chiqadi. Aks holda Sort narxi qo'shiladi: laboratoriyada orders ustida Sort bilan merge join narxi 2158.54, hash join esa 468.22 edi."
  - q: "Reja Nested Loop tanladi, planner tashqi tomondan 10 qator kutdi, haqiqatda 100000 qator chiqdi va so'rov sekin. Birinchi gumon nima?"
    options:
      - "work_mem juda kichik: nested loop ichki natijalarni diskka to'kmoqda"
      - "enable_hashjoin o'chirilgan: planner'da boshqa yo'l qolmagan bo'lishi"
      - "Tashqi tomon kam baholangan: ichki skan juda ko'p marta bajarilmoqda"
      - "Disk sekin: reja to'g'ri, faqat I/O tezligi so'rovni ushlab turibdi"
    answer: 2
    explain: "Nested loop narxi tashqi qatorlar soniga proporsional, shuning uchun u kam baholangan tashqi tomon bilan xavfli. Haqiqiy qatorlar soni ko'p bo'lganda ichki skan yuz minglab marta bajariladi. Tuzatish: baho xatosini topish (51 va 54-darslar), statistikani yoki extended statistics'ni yangilash, enable_nestloop emas."
task:
  title: "Nested loop uchun ichki indeks"
  prompt: |
    Boshlang'ich kod `customers` (1000 qator) va `orders` (20000 qator) jadvallarini yaratadi. `orders.customer_id` ustunida indeks yo'q. `customers.id <= 3` bilan join qilinganda planner hozir butun `orders` jadvalini skan qilib `Hash Join` tanlaydi. `plan_json(q)` yordamchi funksiyasi `EXPLAIN (FORMAT JSON)` natijasini qaytaradi.

    Vazifa: shu so'rov `Nested Loop` bilan bajarilishi uchun mos indeks yarating, keyin `orders` ni `ANALYZE` qiling. Rejada `Seq Scan` qolmasligi va umumiy narx 300 dan past bo'lishi kerak.
  lang: sql
  starter: |
    create table customers (id int primary key, city text not null, name text not null);
    insert into customers select g, 'c' || (g % 50), 'name' || g from generate_series(1, 1000) g;
    create table orders (id int primary key, customer_id int not null, total int not null, note text not null);
    insert into orders
    select g, (g * 13) % 1000 + 1, g % 500, repeat('x', 30)
    from generate_series(1, 20000) g;
    analyze customers;
    analyze orders;

    create function plan_json(q text) returns json
    language plpgsql as $$
    declare
      j json;
    begin
      execute 'explain (format json) ' || q into j;
      return j;
    end $$;

    select plan_json('select * from orders o join customers c on c.id = o.customer_id where c.id <= 3')->0->'Plan'->>'Node Type' as top_node;
  solution: |
    create table customers (id int primary key, city text not null, name text not null);
    insert into customers select g, 'c' || (g % 50), 'name' || g from generate_series(1, 1000) g;
    create table orders (id int primary key, customer_id int not null, total int not null, note text not null);
    insert into orders
    select g, (g * 13) % 1000 + 1, g % 500, repeat('x', 30)
    from generate_series(1, 20000) g;
    analyze customers;
    analyze orders;

    create function plan_json(q text) returns json
    language plpgsql as $$
    declare
      j json;
    begin
      execute 'explain (format json) ' || q into j;
      return j;
    end $$;

    create index orders_customer_idx on orders (customer_id);
    analyze orders;

    select plan_json('select * from orders o join customers c on c.id = o.customer_id where c.id <= 3')->0->'Plan'->>'Node Type' as top_node;
  solutionNotes: |
    - Nested loop ichki tomoni tashqi tomonning har qatori uchun bajariladi. Indekssiz bu 3 ta to'liq `Seq Scan` bo'lardi (3 * 387), shuning uchun planner hash join'ni afzal ko'rgan edi.
    - `orders(customer_id)` indeksi ichki skanni tez qiladi: har mijoz uchun o'rtacha 20 qator. Endi 3 ta arzon qidiruv butun jadvalni skan qilishdan arzon.
    - Indeksdan keyin `ANALYZE` jadval statistikasini yangilaydi va rejalash ma'lumotini ishonchli holga keltiradi; yangi indeks yaratganda uni chaqirish yaxshi odat.
    - Tashqi tomon 3 qatorni emas, minglab qatorni qaytarsa bu reja yomon bo'lardi: shuning uchun nested loop baho xatosiga sezgir (54-dars).
  checklist:
    - "orders.customer_id ustida indeks yaratilgan"
    - "reja Nested Loop"
    - "rejada Seq Scan yo'q"
    - "umumiy narx 300 dan past"
---

## Muammo

Ikkita jadvalni `JOIN` bilan birlashtirishda reja bir xil natijani uch xil yo'l bilan hisoblashi mumkin. Bitta `JOIN` ba'zan 2 millisekundda, ba'zan 2 daqiqada bajariladi va farq ko'pincha join algoritmida. Planner qaysi birini tanlaganini `Nested Loop`, `Hash Join` yoki `Merge Join` tugun nomidan ko'rasiz, lekin nega aynan shu va qanday qilib boshqasiga o'tkazish mumkinligini bilish uchun uchala algoritmning ishini tushunish kerak.

Oldingi darslarda ko'rdik: tugun narxi (cost), baho (rows) va skan turlari. Join shularning ustiga quriladi: join narxi ikkala kirishning narxi va qatorlar soniga bog'liq. Shuning uchun baho xatosi avvalo join algoritmini buzadi.

## Asosiy g'oya

Join har doim ikki kirish bilan ishlaydi: tashqi (outer) va ichki (inner). Algoritm shu ikki kirishdan qanday natija yasashini belgilaydi.

### Nested loop

Tashqi tomondagi har qator uchun ichki tomon skan qilinadi va mos qatorlar qaytariladi. Soddalashtirilgan narx: tashqi skan narxi + tashqi qatorlar soni * ichki skan narxi. Algoritm tengsiz, ixtiyoriy shart bilan ishlaydi (`<`, `LIKE`, funksiya). Agar ichkida tashqi qator qiymati bo'yicha indeks bo'lsa, har qidiruv arzon va tashqi tomon kichik bo'lganda bu eng yaxshi usul. Aks holda ichki skan qayta-qayta takrorlanadi. Kirishlar kichik bo'lsa ham u ishlatiladi.

Ichki tomon takrorlanuvchi bo'lgani uchun planner `Memoize` tugunini qo'yishi mumkin: bir xil parametr bilan takror qilingan ichki qidiruv natijasi keshda saqlanadi. Tashqi qatorlarda bir xil kalit qiymatlari ko'p uchrasa bu qimmat qidiruvlarni tejaydi.

### Hash join

Avval ichki tomon skan qilinadi va qatorlar join kaliti bo'yicha xotiradagi hash jadvalga yig'iladi (`Hash` tuguni). Keyin tashqi tomon skan qilinadi va har qator uchun hash jadvaldan mos kalit qidiriladi. Ikkala jadval ham bir martadan o'qiladi, tartiblash kerak emas. Shuning uchun katta jadvallarni birlashtirishda hash join odatda yaxshi. Shart: join sharti tenglik bo'lishi va operator hash'lana olishi kerak. Planner odatda kichik tomonni hash jadvalga yig'adi, chunki jadval xotiraga sig'ishi kerak. Sig'masa, join qatorlarni batch'larga bo'ladi va vaqtinchalik fayllarga yozadi.

### Merge join

Ikkala tomon join kaliti bo'yicha tartiblanadi va ular sinxron o'qiladi: ikki ko'rsatkich oldinga siljiydi va mos qatorlar yig'iladi. Har tomon bir marta o'qiladi, hash jadval kerak emas. Shart: tenglik sharti va tartiblash. Tartiblangan oqimni indeks (kalit bo'yicha B-tree) bepul bersa, merge join juda arzon; aks holda `Sort` tuguni qo'shiladi. Natija ham kalit bo'yicha tartiblangan chiqadi, bu keyingi `ORDER BY` yoki `GROUP BY` uchun foydali.

| Algoritm | Join sharti | Kirish talabi | Kuchli tomoni |
|---|---|---|---|
| Nested loop | har qanday | ichkida indeks yoki kichik kirish | kam tashqi qator, indeksli ichki tomon |
| Hash join | tenglik | kichik tomon xotiraga sig'ishi | katta jadvallar, tartiblash kerak emas |
| Merge join | tenglik | tartiblangan kirish | tartiblangan oqim yoki tartiblangan natija |

## Chuqurroq: tanlov va uning sezgirligi

Planner uchala algoritm uchun narx hisoblaydi (kirish yo'llari va ularning narxlari bilan birga) va eng arzonini oladi. Boshqa turlar ham bor: `LEFT JOIN`, `EXISTS` (semi join), `NOT EXISTS` (anti join) uchun algoritmlar o'sha strategiyalarning variantlari (`Hash Semi Join`, `Hash Right Join`, `Hash Right Anti Join`). Planner ba'zan hash tomonlarini almashtirib, chap join'ni "o'ng" join sifatida bajaradi, natija o'zgarmaydi.

Boshlanish narxi ham farq qiladi. Hash join'da avval hash jadval to'liq qurilishi kerak, shuning uchun uning boshlanish narxi ancha yuqori (laboratoriyada `Hash Join` 28.50 dan boshlanadi, `Nested Loop` esa 0.29 dan). Nested loop'da birinchi natija qator tashqi va ichki indeks bo'yicha darhol chiqishi mumkin. Shu sababli `LIMIT 10` bilan so'rovda planner (50-darsdagi interpolyatsiya tufayli) nested loop'ni afzal ko'rishi mumkin, to'liq natija kerak bo'lganda esa hash join odatda yutadi. Bu qoida emas: har holatda narxni `EXPLAIN` bilan ko'rish kerak.

Semi va anti join'lar `EXISTS` va `NOT EXISTS` uchun ishlatiladi. Ular ichki tomonda birinchi mos qatorni topishi bilan to'xtaydi (semi) yoki umuman mos qator yo'qligini tekshiradi (anti), shuning uchun `EXISTS` oddiy join'dan arzonroq bo'lishi mumkin: ichki tomondagi dublikatlar natijani ko'paytirmaydi va tashqi qator bir marta chiqadi.

Join qatorlar soni bahosi (54-dars) ham muhim: `rows=20000` laboratoriyada 20000 * 1000 * (1 / 1000) dan keladi. Ikki jadvaldagi kalit ustunlarining `n_distinct` qiymati yoki MCV'i noto'g'ri bo'lsa, shu son xato bo'ladi va algoritm tanlovi ham.

Sezgirlik. Nested loop narxi tashqi qatorlar soniga to'g'ri proporsional: tashqi tomon bahosi 10 emas 100000 bo'lsa, rejaning yaxshi tomoni yo'qoladi. Hash join xotiraga bog'liq: hash jadval `work_mem * hash_mem_multiplier` (default 2.0) dan oshsa batch'lar va I/O paydo bo'ladi, narx va vaqt oshadi (59-dars ichki tartiblash va xotira haqida batafsil). Merge join tartiblashga bog'liq: tartiblangan kirish bo'lmasa Sort narxi qo'shiladi va u ko'pincha hash join'dan qimmat.

Join shartining bir qismi tenglik, qolgani boshqa bo'lishi mumkin: tenglik qismi `Hash Cond` yoki `Merge Cond` bo'ladi, qolgani `Join Filter` sifatida har juft uchun tekshiriladi. Faqat tengsizlik bo'lsa (`o.total < c.id`) faqat nested loop qoladi.

Planner yo'lni taqiqlamaydi, faqat uni qimmatlashtiradi (52-dars). `enable_hashjoin`, `enable_mergejoin` va `enable_nestloop` bilan uchala yo'lning narxini ko'rish mumkin va bu planner tanlovini tekshirishning eng tez usuli.

## Misol: bir join, uch algoritm

`customers` 1000 qator, `orders` 20000 qator, har buyurtma bitta mijozga tegishli. Avval bir so'rovni uchala algoritm bilan solishtiramiz.

```pg run
create table customers (id int primary key, city text not null, name text not null);
insert into customers select g, 'c' || (g % 50), 'name' || g from generate_series(1, 1000) g;
create table orders (id int primary key, customer_id int not null, total int not null, note text not null);
insert into orders select g, (g * 13) % 1000 + 1, g % 500, repeat('x', 30) from generate_series(1, 20000) g;
vacuum analyze customers;
vacuum analyze orders;

explain select * from orders o join customers c on c.id = o.customer_id;

set enable_hashjoin = off;
explain select * from orders o join customers c on c.id = o.customer_id;

set enable_nestloop = off;
explain select * from orders o join customers c on c.id = o.customer_id;
```

```text
Hash Join  (cost=28.50..468.22 rows=20000 width=57)
  Hash Cond: (o.customer_id = c.id)
  ->  Seq Scan on orders o  (cost=0.00..387.00 rows=20000 width=43)
  ->  Hash  (cost=16.00..16.00 rows=1000 width=14)
        ->  Seq Scan on customers c  (cost=0.00..16.00 rows=1000 width=14)

Nested Loop  (cost=0.29..1181.66 rows=20000 width=57)
  ->  Seq Scan on orders o  (cost=0.00..387.00 rows=20000 width=43)
  ->  Memoize  (cost=0.29..0.30 rows=1 width=14)
        Cache Key: o.customer_id
        Cache Mode: logical
        Estimates: capacity=1000 distinct keys=1000 lookups=20000 hit percent=95.00%
        ->  Index Scan using customers_pkey on customers c  (cost=0.28..0.29 rows=1 width=14)
              Index Cond: (id = o.customer_id)

Merge Join  (cost=1816.06..2158.54 rows=20000 width=57)
  Merge Cond: (c.id = o.customer_id)
  ->  Index Scan using customers_pkey on customers c  (cost=0.28..40.27 rows=1000 width=14)
  ->  Sort  (cost=1815.77..1865.77 rows=20000 width=43)
        Sort Key: o.customer_id
        ->  Seq Scan on orders o  (cost=0.00..387.00 rows=20000 width=43)
```

Planner `Hash Join` ni tanladi (468.22): `customers` ustida `Hash`, `orders` skan qilinib unga qarab tekshiriladi. Hash join o'chirilgach `Nested Loop` chiqdi (1181.66), ichkida `Memoize`: har 20000 buyurtma uchun mijozni indeksdan qidirish kerak, lekin 1000 xil mijoz bo'lgani uchun `Estimates` qatori 95% hit kutadi (`capacity=1000 distinct keys=1000`). Nested loop ham o'chirilgach `Merge Join` qoladi (2158.54), `orders` tomonida `Sort` bor: tartiblash narxi uni eng qimmat qiladi.

Endi tashqi tomon kichik bo'lganda:

```pg run
create table customers (id int primary key, city text not null, name text not null);
insert into customers select g, 'c' || (g % 50), 'name' || g from generate_series(1, 1000) g;
create table orders (id int primary key, customer_id int not null, total int not null, note text not null);
insert into orders select g, (g * 13) % 1000 + 1, g % 500, repeat('x', 30) from generate_series(1, 20000) g;
vacuum analyze customers;
vacuum analyze orders;

explain select * from orders o join customers c on c.id = o.customer_id where c.id <= 3;

create index orders_customer_idx on orders (customer_id);
analyze orders;

explain select * from orders o join customers c on c.id = o.customer_id where c.id <= 3;
explain (analyze, buffers off, timing off) select * from orders o join customers c on c.id = o.customer_id where c.id <= 3;
```

```text
Hash Join  (cost=8.37..448.09 rows=60 width=57)
  Hash Cond: (o.customer_id = c.id)
  ->  Seq Scan on orders o  (cost=0.00..387.00 rows=20000 width=43)
  ->  Hash  (cost=8.33..8.33 rows=3 width=14)
        ->  Index Scan using customers_pkey on customers c  (cost=0.28..8.33 rows=3 width=14)
              Index Cond: (id <= 3)

Nested Loop  (cost=4.72..188.74 rows=60 width=57)
  ->  Index Scan using customers_pkey on customers c  (cost=0.28..8.33 rows=3 width=14)
        Index Cond: (id <= 3)
  ->  Bitmap Heap Scan on orders o  (cost=4.44..59.94 rows=20 width=43)
        Recheck Cond: (customer_id = c.id)
        ->  Bitmap Index Scan on orders_customer_idx  (cost=0.00..4.44 rows=20 width=0)
              Index Cond: (customer_id = c.id)

Nested Loop  (cost=4.72..188.74 rows=60 width=57) (actual rows=60.00 loops=1)
  ->  Index Scan using customers_pkey on customers c  (cost=0.28..8.33 rows=3 width=14) (actual rows=3.00 loops=1)
        Index Cond: (id <= 3)
        Index Searches: 1
  ->  Bitmap Heap Scan on orders o  (cost=4.44..59.94 rows=20 width=43) (actual rows=20.00 loops=3)
        Recheck Cond: (customer_id = c.id)
        Heap Blocks: exact=60
        ->  Bitmap Index Scan on orders_customer_idx  (cost=0.00..4.44 rows=20 width=0) (actual rows=20.00 loops=3)
              Index Cond: (customer_id = c.id)
              Index Searches: 3
Planning Time: 0.158 ms
Execution Time: 0.251 ms
```

`c.id <= 3` mijozlarni 3 qatorga kamaytiradi. Indekssiz plan `Hash Join` va butun `orders` ni skan qiladi (448.09). `orders(customer_id)` indeksi va `ANALYZE` dan keyin `Nested Loop` (188.74) chiqdi: tashqi tomon 3 qator, ichki tomon `Bitmap Heap Scan` har safar 20 qator oladi. `EXPLAIN ANALYZE` da ichki tugun `loops=3` ko'rsatadi, `Index Searches: 3` esa indeksga uch marta tushilganini bildiradi.

Hash join xotiraga sig'masa:

```pg run
create table orders (id int primary key, customer_id int not null, total int not null, note text not null);
insert into orders select g, (g * 13) % 1000 + 1, g % 500, repeat('x', 30) from generate_series(1, 20000) g;
create table payments (id int primary key, order_id int not null, amount int not null, memo text not null);
insert into payments select g, (g * 7) % 20000 + 1, g % 100, repeat('y', 30) from generate_series(1, 20000) g;
vacuum analyze orders;
vacuum analyze payments;

explain (analyze, buffers off, timing off) select count(*) from orders o join payments p on p.order_id = o.id;

set work_mem = '64kB';
explain (analyze, buffers off, timing off) select count(*) from orders o join payments p on p.order_id = o.id;
```

```text
Aggregate  (cost=1126.51..1126.52 rows=1 width=8) (actual rows=1.00 loops=1)
  ->  Hash Join  (cost=637.00..1076.51 rows=20000 width=0) (actual rows=20000.00 loops=1)
        Hash Cond: (p.order_id = o.id)
        ->  Seq Scan on payments p  (cost=0.00..387.00 rows=20000 width=4) (actual rows=20000.00 loops=1)
        ->  Hash  (cost=387.00..387.00 rows=20000 width=4) (actual rows=20000.00 loops=1)
              Buckets: 32768  Batches: 1  Memory Usage: 675kB
              ->  Seq Scan on orders o  (cost=0.00..387.00 rows=20000 width=4) (actual rows=20000.00 loops=1)
Planning Time: 0.843 ms
Execution Time: 12.932 ms

Aggregate  (cost=1442.51..1442.52 rows=1 width=8) (actual rows=1.00 loops=1)
  ->  Hash Join  (cost=716.00..1392.51 rows=20000 width=0) (actual rows=20000.00 loops=1)
        Hash Cond: (p.order_id = o.id)
        ->  Seq Scan on payments p  (cost=0.00..387.00 rows=20000 width=4) (actual rows=20000.00 loops=1)
        ->  Hash  (cost=387.00..387.00 rows=20000 width=4) (actual rows=20000.00 loops=1)
              Buckets: 4096  Batches: 8  Memory Usage: 84kB
              ->  Seq Scan on orders o  (cost=0.00..387.00 rows=20000 width=4) (actual rows=20000.00 loops=1)
Planning Time: 0.388 ms
Execution Time: 29.699 ms
```

Birinchi rejada `Buckets: 32768 Batches: 1 Memory Usage: 675kB`: hash jadval to'liq xotirada. `work_mem = 64kB` bo'lganda `Batches: 8` va `Memory Usage: 84kB`: join qatorlarni 8 bo'lakka bo'lib, vaqtinchalik fayllarga yozdi va navbat bilan qayta ishladi. Natija bir xil, lekin narx 1076 dan 1392 ga oshdi.

Merge join va uning tartiblangan oqimi:

```pg run
create table customers (id int primary key, city text not null, name text not null);
insert into customers select g, 'c' || (g % 50), 'name' || g from generate_series(1, 1000) g;
create table orders (id int primary key, customer_id int not null, total int not null, note text not null);
insert into orders select g, (g * 13) % 1000 + 1, g % 500, repeat('x', 30) from generate_series(1, 20000) g;
create index orders_customer_idx on orders (customer_id);
vacuum analyze customers;
vacuum analyze orders;

set enable_hashjoin = off;
set enable_nestloop = off;
explain select * from orders o join customers c on c.id = o.customer_id;
explain select o.customer_id, c.name from orders o join customers c on c.id = o.customer_id order by c.id;
```

```text
Merge Join  (cost=0.56..1421.05 rows=20000 width=57)
  Merge Cond: (o.customer_id = c.id)
  ->  Index Scan using orders_customer_idx on orders o  (cost=0.29..1128.27 rows=20000 width=43)
  ->  Index Scan using customers_pkey on customers c  (cost=0.28..40.27 rows=1000 width=14)

Merge Join  (cost=0.56..673.06 rows=20000 width=15)
  Merge Cond: (o.customer_id = c.id)
  ->  Index Only Scan using orders_customer_idx on orders o  (cost=0.29..380.29 rows=20000 width=4)
  ->  Index Scan using customers_pkey on customers c  (cost=0.28..40.27 rows=1000 width=11)
```

Ikkala tomonda indeks bor, shuning uchun `Merge Join` `Sort`siz ishlaydi: `orders_customer_idx` va `customers_pkey` ikkalasi ham `customer_id` va `id` tartibida o'qiladi. Ikkinchi so'rovda `order by c.id` ham alohida `Sort` talab qilmaydi: merge join natijasi allaqachon kalit bo'yicha tartiblangan.

Va nihoyat, join turlari hamda tengsizlik sharti:

```pg run
create table customers (id int primary key, city text not null, name text not null);
insert into customers select g, 'c' || (g % 50), 'name' || g from generate_series(1, 1000) g;
create table orders (id int primary key, customer_id int not null, total int not null, note text not null);
insert into orders select g, (g * 13) % 1000 + 1, g % 500, repeat('x', 30) from generate_series(1, 20000) g;
vacuum analyze customers;
vacuum analyze orders;

explain select * from customers c where exists (select 1 from orders o where o.customer_id = c.id and o.total = 7);
explain select * from customers c where not exists (select 1 from orders o where o.customer_id = c.id and o.total = 7);
explain select * from orders o join customers c on o.total < c.id where o.id < 5;
```

```text
Hash Semi Join  (cost=437.50..457.52 rows=40 width=14)
  Hash Cond: (c.id = o.customer_id)
  ->  Seq Scan on customers c  (cost=0.00..16.00 rows=1000 width=14)
  ->  Hash  (cost=437.00..437.00 rows=40 width=4)
        ->  Seq Scan on orders o  (cost=0.00..437.00 rows=40 width=4)
              Filter: (total = 7)

Hash Right Anti Join  (cost=28.50..465.63 rows=960 width=14)
  Hash Cond: (o.customer_id = c.id)
  ->  Seq Scan on orders o  (cost=0.00..437.00 rows=40 width=4)
        Filter: (total = 7)
  ->  Hash  (cost=16.00..16.00 rows=1000 width=14)
        ->  Seq Scan on customers c  (cost=0.00..16.00 rows=1000 width=14)

Nested Loop  (cost=0.29..84.37 rows=1333 width=57)
  Join Filter: (o.total < c.id)
  ->  Seq Scan on customers c  (cost=0.00..16.00 rows=1000 width=14)
  ->  Materialize  (cost=0.29..8.38 rows=4 width=43)
        ->  Index Scan using orders_pkey on orders o  (cost=0.29..8.36 rows=4 width=43)
              Index Cond: (id < 5)
```

`EXISTS` va `NOT EXISTS` uchun `Hash Semi Join` va `Hash Right Anti Join` (mijoz bo'yicha hash qilingan). Tenglik sharti bo'lmagan oxirgi join esa faqat `Nested Loop` bilan ishlaydi, `Join Filter` bilan: planner tashqi tomon qilib `customers` ni oldi, ichkida esa 4 qatorli `orders` natijasi `Materialize` bilan xotirada saqlanadi va 1000 marta qayta o'qiladi.

### Mashq: nested loop uchun ichki indeks

Starter oldingi laboratoriyadagi jadvallarni yaratadi va `c.id <= 3` filtrli join rejasini ko'rsatadi: hozir `Hash Join`. Vazifa: `Nested Loop` bilan arzon reja olish.

```pg run
create table customers (id int primary key, city text not null, name text not null);
insert into customers select g, 'c' || (g % 50), 'name' || g from generate_series(1, 1000) g;
create table orders (id int primary key, customer_id int not null, total int not null, note text not null);
insert into orders
select g, (g * 13) % 1000 + 1, g % 500, repeat('x', 30)
from generate_series(1, 20000) g;
analyze customers;
analyze orders;

create function plan_json(q text) returns json
language plpgsql as $$
declare
  j json;
begin
  execute 'explain (format json) ' || q into j;
  return j;
end $$;

select plan_json('select * from orders o join customers c on c.id = o.customer_id where c.id <= 3')->0->'Plan'->>'Node Type' as top_node;
```

```pg test
select 'yuqori tugun Nested Loop' as test,
       plan_json('select * from orders o join customers c on c.id = o.customer_id where c.id <= 3')->0->'Plan'->>'Node Type' = 'Nested Loop' as ok;
select 'rejada Seq Scan yo''q' as test,
       plan_json('select * from orders o join customers c on c.id = o.customer_id where c.id <= 3')::text not like '%"Seq Scan"%' as ok;
select 'umumiy narx 300 dan past' as test,
       (plan_json('select * from orders o join customers c on c.id = o.customer_id where c.id <= 3')->0->'Plan'->>'Total Cost')::numeric < 300 as ok;
select 'orders.customer_id uchun indeks bor' as test,
       exists (select 1 from pg_index i join pg_attribute a on a.attrelid = i.indrelid and a.attnum = i.indkey[0]
               where i.indrelid = 'orders'::regclass and a.attname = 'customer_id') as ok;
select 'join natijasi to''g''ri (60 qator)' as test,
       (select count(*) from orders o join customers c on c.id = o.customer_id where c.id <= 3) = 60 as ok;
```

## Qachon qo'llamaslik kerak

- Nested loop'ni majburlamang. `enable_hashjoin = off` kabi sozlamalar tahlil uchun, doimiy yechim emas: bahosi xato bo'lgan tashqi tomon bilan nested loop kutilmagan darajada sekinlashadi.
- Har join uchun alohida indeks yaratavermang. Ichki tomondagi indeks faqat tashqi tomon kichik bo'lganda yoki nested loop kerak bo'lganda foyda beradi; katta jadvallar uchun hash join indekssiz yaxshi.
- Hash join'ni tezlashtirish uchun `work_mem` ni global oshirmang: har so'rov va har operatsiya uchun alohida ajratiladi, ko'p parallel ulanishda xotira tugashi mumkin (OOM). Muammoli so'rov yoki rol uchun oshiring (59-dars).
- Merge join'ni indeks bilan majburlamang. Tartiblash arzon bo'lmasa u hash join'dan sekin.
- Tengsizlik bilan katta jadvallarni birlashtirishni nested loop'ga qoldirmang. Shartni tenglikka keltirish (masalan, diapazonni oldindan bakett'larga bo'lish) yoki boshqacha so'rov kerak.

## Production'da

- Rejada nested loop ko'rganda ichki tugunning `loops` va `actual rows` qiymatlarini tekshiring: `loops` yuz minglab bo'lsa va ichki tomon `Seq Scan` bo'lsa, bu tez-tez yo'qolgan indeks yoki xato baho belgisi.
- `Hash` tugunida `Batches > 1` va `Memory Usage` ni kuzating. Muntazam batch'lar ko'rinsa, `work_mem` yoki `hash_mem_multiplier` ni muammoli rol uchun oshirishni ko'ring, lekin avval qatorlar soni bahosi to'g'riligini tekshiring.
- Hash tomoni kichik bo'lishi kerak: agar `Hash` katta jadvalda qurilsa, baho xato bo'lishi yoki statistika eskirgan bo'lishi mumkin (53 va 54-darslar).
- Join'ni tuzatish tartibi: (1) qaysi algoritm tanlangani va nega kutilmagani, (2) kirishlarning `rows` va `actual rows` farqi, (3) ichki tomonda indeks bormi, (4) hash tomoni xotiraga sig'adimi, (5) shundan keyingina `enable_*` bilan muqobil narxlarni solishtirish. Bu tartib baho xatosini sozlama bilan yashirib qo'yishdan saqlaydi.
- Join tartibi: ko'p jadvalli so'rovda planner qaysi juftni birinchi birlashtirishni ham tanlaydi: bu 58-darsda.
- Parallel join variantlari (`Parallel Hash Join`) 60-darsda.
- Planni solishtirishda enable_* bilan uchala algoritmning narxini oling, lekin faqat natijaga qarab: haqiqiy ijro vaqti uchun `EXPLAIN (ANALYZE, BUFFERS)` ni ishlating (51-dars).

## Xulosa

- Join uch strategiyadan birini tanlaydi: `Nested Loop` (tashqi qator uchun ichki skan), `Hash Join` (ichki tomondan hash jadval), `Merge Join` (tartiblangan oqimlar).
- Nested loop kam tashqi qator va indeksli ichki tomon uchun yaxshi, `Memoize` takrorlanuvchi qidiruvlarni keshlaydi; baho xatosiga sezgir.
- Hash join katta jadvallar uchun, faqat tenglik sharti bilan; hash jadval xotiraga sig'masa `Batches` ortadi va vaqtinchalik fayllar ishlatiladi.
- Merge join tartiblangan kirish yoki tartiblangan natija kerak bo'lganda arzon; aks holda `Sort` narxi qo'shiladi.
- Tengsizlik bilan join uchun faqat nested loop mumkin; `Hash Cond` va `Merge Cond` faqat tenglik uchun.
- Tanlov narx va qator soni bahosiga bog'liq: xato topilsa avval statistikani tuzating, `enable_*` ni emas.
