---
n: 88
slug: partitioning
title: "Partitioning: declarative partitioning va partition pruning"
summary: "Katta jadvalni bir nechta jismoniy jadvalga (partition) bo'lish: range, list va hash usullari, partition kaliti tanlovi, default partition, primary key'ga qo'yiladigan talab, qatorlarning partition'lar orasida ko'chishi. Partition pruning plan paytida va bajarilish paytida: EXPLAIN'da Subplans Removed. Partition soni va rejalashtirish narxi. Laboratoriyada partition'larni yaratamiz, pruning'ni EXPLAIN bilan ko'ramiz va partition layout'ni tuzatamiz."
duration: 60
sources:
  - id: pg-partitioning
    note: "ddl.sgml'dagi 'Table Partitioning' bo'limi: declarative partitioning (range, list, hash), default partition, partition kaliti va PK/unique talabi, qatorlarning ko'chishi, partition pruning (plan va bajarilish vaqti), Best Practices (partition soni, rejalashtirish xarajati)"
  - id: rogov
    note: "Kitobdagi partitioning haqidagi fon: partition'lar va rejalashtirish; aniq xatti-harakat PostgreSQL 19 hujjati va laboratoriya natijalari bilan tekshirilgan"
  - id: pg-query-config
    note: "enable_partition_pruning sozlamasi (default on) va enable_partitionwise_join, enable_partitionwise_aggregate (default off); plan_cache_mode generic plan misoli uchun"
quiz:
  - q: "Jadval created_on bo'yicha range partition qilingan. Qaysi so'rov partition pruning'dan foyda ko'radi?"
    options:
      - "select * from orders where customer_id = 42 and amount > 0"
      - "select * from orders where created_on = '2026-02-15'"
      - "select count(*) from orders where status <> 'cancelled'"
      - "select * from orders order by amount desc limit 10 offset 20"
    answer: 1
    explain: "Pruning faqat partition kalitiga qo'yilgan, partition chegaralariga mos shartlarda ishlaydi. Kalit ustuni bo'yicha shart bitta partition'ni qoldiradi. customer_id, status yoki boshqa ustun bo'yicha filtr va saralash hamma partition'larni o'qiydi."
  - q: "Partitioned jadvalda PRIMARY KEY (id) berishga urinildi, partition kaliti created_on. Nima bo'ladi?"
    options:
      - "Ishlaydi: `id` global indeks orqali hamma partition'larda unique bo'ladi"
      - "Ishlaydi, lekin `id` har bir partition ichidagina alohida unique bo'ladi"
      - "Ishlaydi, lekin server kalit yetishmasligi haqida ogohlantirish chiqaradi"
      - "Xato: PRIMARY KEY partition kalitining hamma ustunlarini o'z ichiga olishi shart"
    answer: 3
    explain: "Unique indeks har partition'ning o'zida bo'ladi, global indeks yo'q. Shuning uchun unique cheklov partition kaliti ustunlarini o'z ichiga olishi shart, aks holda partition'lar orasida takrorlanishni tekshirib bo'lmaydi. Yechim: PRIMARY KEY (id, created_on)."
  - q: "Partition'lar Yanvar va Fevralni qoplaydi, default partition yo'q. Mart sanali qator INSERT qilinsa nima bo'ladi?"
    options:
      - "Xato: no partition of relation found for row"
      - "Qator avtomatik yangi partition'ga tushadi"
      - "Qator eng oxirgi partition'ga tushadi"
      - "Qator jimgina tashlab yuboriladi"
    answer: 0
    explain: "PostgreSQL partition'ni o'zi yaratmaydi. Mos partition yo'q bo'lsa va default partition bo'lmasa INSERT xato bilan tugaydi. Shuning uchun partition'larni oldindan yaratish (yoki default partition) kerak."
  - q: "EXPLAIN (ANALYZE) da 'Subplans Removed: 2' qatori nimani anglatadi?"
    options:
      - "Ikkita subquery so'rov bajarilishi davomida timeout sabab bekor qilindi"
      - "Rejalashtirish paytida ikki partition katalogdan butunlay o'chirildi"
      - "Bajarilish paytida ikki partition chiqarib tashlandi va o'qilmadi"
      - "Ikki partition buzilgan deb topildi va natijadan olib tashlandi"
    answer: 2
    explain: "Parametrli so'rovda (generic plan) partition qiymati rejalashtirishda noma'lum bo'lishi mumkin. Executor qiymat ma'lum bo'lgach keraksiz Append bolalarini olib tashlaydi va 'Subplans Removed' deb ko'rsatadi. Bu bajarilish vaqtidagi pruning."
  - q: "Partition kaliti ustunini UPDATE bilan o'zgartirib, qator boshqa partition chegarasiga tushdi. Nima sodir bo'ladi?"
    options:
      - "Xato beradi: partition kaliti ustunini UPDATE bilan o'zgartirib bo'lmaydi"
      - "Qator eski partition'da qoladi, faqat kalit qiymati yangilanadi"
      - "Qator default partition'ga o'tib, VACUUM'da joyiga ko'chadi"
      - "Qator eski partition'dan o'chirilib, yangisiga qo'shiladi (row movement)"
    answer: 3
    explain: "Declarative partitioning'da UPDATE qatorni mos partition'ga ko'chiradi. Bu ichida DELETE va INSERT kabi ishlaydi, shuning uchun kalit ustunini tez-tez o'zgartirish qimmat va kalit sifatida o'zgarmas ustun tanlash yaxshi."
  - q: "Hujjatdagi best practice'ga ko'ra partition soni haqida nima to'g'ri?"
    options:
      - "Partition qancha ko'p bo'lsa, pruning sabab so'rov shuncha tez ishlaydi"
      - "Juda ko'p partition rejalashtirish vaqti va xotira sarfini oshiradi"
      - "Partition soni ta'sir qilmaydi, chunki planner keraksizini darhol tashlaydi"
      - "Bitta partition'dan ko'pi foyda bermaydi, chunki hammasi o'qiladi"
    answer: 1
    explain: "Hujjatga ko'ra planner pruning qolgan partition'larni kamaytirsa, bir necha ming partition'gacha yaxshi ishlaydi; lekin partition ko'p bo'lsa rejalashtirish uzayadi va har sessiya partition metama'lumotini xotirasiga yuklaydi."
task:
  title: "Partition layout'ni tuzatish"
  prompt: |
    Starter `orders` jadvalini yaratadi: `created_on` bo'yicha range partition, faqat Yanvar va Mart partition'lari bor, to'rtta qator kiritilgan. `partition_report` view'i har barg (leaf) partition'ning nomini, chegarasini va qator sonini ko'rsatadi. Starter qismini o'zgartirmasdan oxiriga buyruqlar qo'shing:

    - Fevral uchun `orders_2026_02` partition'ini yarating (`2026-02-01` dan `2026-03-01` gacha, yuqori chegara kirmaydi);
    - default partition `orders_default` ni yarating;
    - ikki qator qo'shing: `(5, '2026-02-10', 50)` va `(6, '2026-04-05', 60)`.

    Natijada view to'rtta partition ko'rsatishi kerak: Yanvarda ikki, Fevralda bir, Martda ikki va default'da bir qator.
  lang: sql
  starter: |
    create table orders (
      id bigint,
      created_on date not null,
      amount numeric,
      primary key (id, created_on)
    ) partition by range (created_on);
    create table orders_2026_01 partition of orders for values from ('2026-01-01') to ('2026-02-01');
    create table orders_2026_03 partition of orders for values from ('2026-03-01') to ('2026-04-01');
    insert into orders values
      (1, '2026-01-05', 10),
      (2, '2026-01-20', 20),
      (3, '2026-03-02', 30),
      (4, '2026-03-15', 40);

    create view partition_report as
    select c.relname::text as partition,
           pg_get_expr(c.relpartbound, c.oid) as bound,
           (select count(*) from orders o where o.tableoid = c.oid) as row_count
    from pg_partition_tree('orders') t
    join pg_class c on c.oid = t.relid
    where t.isleaf;

    select * from partition_report order by partition;
  solution: |
    create table orders (
      id bigint,
      created_on date not null,
      amount numeric,
      primary key (id, created_on)
    ) partition by range (created_on);
    create table orders_2026_01 partition of orders for values from ('2026-01-01') to ('2026-02-01');
    create table orders_2026_03 partition of orders for values from ('2026-03-01') to ('2026-04-01');
    insert into orders values
      (1, '2026-01-05', 10),
      (2, '2026-01-20', 20),
      (3, '2026-03-02', 30),
      (4, '2026-03-15', 40);

    create view partition_report as
    select c.relname::text as partition,
           pg_get_expr(c.relpartbound, c.oid) as bound,
           (select count(*) from orders o where o.tableoid = c.oid) as row_count
    from pg_partition_tree('orders') t
    join pg_class c on c.oid = t.relid
    where t.isleaf;

    create table orders_2026_02 partition of orders for values from ('2026-02-01') to ('2026-03-01');
    create table orders_default partition of orders default;
    insert into orders values
      (5, '2026-02-10', 50),
      (6, '2026-04-05', 60);

    select * from partition_report order by partition;
  solutionNotes: |
    - Yuqori chegara kirmaydi: `to ('2026-03-01')` bo'lsa 1-mart qatori Fevralga emas, Mart partition'iga tushadi. Shu sababli partition'lar orasida bo'shliq ham, ustma-ust tushish ham bo'lmaydi.
    - Default partition chegarasiz: qolgan hamma qiymat unga tushadi (`2026-04-05`). Hujjatga ko'ra default partition bor bo'lsa, yangi partition qo'shishda PostgreSQL default'ni tekshirib, mos qatorlar yo'qligini ko'radi: default katta bo'lsa bu skanerlash qimmat (89-dars).
    - Fevral qatorlari Fevral partition'ini yaratgandan keyin kiritildi. Fevral partition'i bo'lmaganda `2026-02-10` default'ga tushar edi va keyin Fevral partition'ini yaratish xato bilan tugardi.
    - View `pg_partition_tree('orders')` va `pg_get_expr(relpartbound, oid)` orqali ishlaydi: partition ro'yxati katalogdan olinadi, shuning uchun yangi partition qo'shilsa view o'zgarishsiz yangilanadi.
  checklist:
    - "orders_2026_02 partition'i Fevral chegarasi bilan yaratilgan"
    - "default partition mavjud"
    - "Fevral va Aprel qatorlari mos partition'larga tushgan"
    - "primary key partition kalitini o'z ichiga oladi"
---

## Muammo

Jadval o'sdi: bir milliardlab qator, indeks xotiraga sig'masdi, VACUUM soatlab ishlaydi, eski ma'lumotni o'chirish uchun `DELETE` millionlab o'lik qator qoldiradi (29-dars). So'rovlarning ko'pi so'nggi haftaga tegishli, lekin planner butun jadvalni ko'rishga majbur. Bitta katta jadval o'rniga bir necha kichik jadvalga bo'lish kerak: har oyga bittadan.

Qo'lda yechim bor: `orders_2026_01`, `orders_2026_02` jadvallarini yaratib, ilovada qaysi biriga yozishni hal qilish. Lekin bu ilovaga bog'lanish, so'rovlarda `UNION ALL` va xatolar manbai. PostgreSQL buni tizim darajasida beradi: declarative partitioning. Dasturchi bitta `orders` jadvalini ko'radi, server qatorni kerakli bo'lakka yo'naltiradi, so'rovda esa keraksiz bo'laklarni o'qimaydi.

## Asosiy g'oya

**Partitioned jadval** o'zi ma'lumot saqlamaydi: u faqat sxema va partition kalitini tutadi. Ma'lumot **partition**'larda, ya'ni oddiy jadvallarda saqlanadi. Har partition kalit qiymatlarining bir qismi uchun javob beradi. INSERT parent'ga yoziladi va server kalit bo'yicha partition'ni tanlaydi. SELECT parent'ga yoziladi va server qaysi partition'lar kerakligini aniqlaydi.

Uch usul bor:

- **Range**: kalit diapazonlari (sana, ID). Eng ko'p ishlatiladi: vaqt bo'yicha bo'lish.
- **List**: aniq qiymatlar ro'yxati (mintaqa, tenant turi).
- **Hash**: `modulus` va `remainder` bo'yicha tekis taqsimlash; tabiiy diapazon yo'q, lekin bir tekis yuklama kerak bo'lganda (90-dars).

```sql
create table orders (
  id bigint,
  created_on date not null,
  amount numeric,
  primary key (id, created_on)
) partition by range (created_on);

create table orders_2026_01 partition of orders
  for values from ('2026-01-01') to ('2026-02-01');

-- list va hash uchun shakl
-- create table t_eu partition of t for values in ('eu', 'uk');
-- create table t_h0 partition of t for values with (modulus 4, remainder 0);
```

Range chegarasi quyi tomondan kiradi, yuqori tomondan kirmaydi: `from ('2026-01-01') to ('2026-02-01')` Yanvarning hamma kunini qoplaydi, 1-fevral esa keyingi partition'ga tushadi.

```mermaid
flowchart TD
    Q["INSERT / SELECT orders"] --> P["orders (partitioned, ma'lumot yo'q)"]
    P --> A["orders_2026_01"]
    P --> B["orders_2026_02"]
    P --> C["orders_2026_03"]
    P --> D["orders_default"]
```

Partitioning faqat jadval katta bo'lganda foyda beradi. Hujjat bosh qoidani beradi: jadval hajmi serverning jismoniy xotirasidan oshganda. Foydalar: yaxshi pruning bilan so'rovlar tezlashadi, indekslar kichrayadi va xotiraga sig'adi, ommaviy yuklash va o'chirish partition qo'shish yoki olib tashlash orqali bajariladi (`DROP TABLE` yoki `DETACH PARTITION` ommaviy `DELETE`dan ancha tez va VACUUM yukini keltirmaydi), kam ishlatiladigan ma'lumotni arzon saqlashga ko'chirish mumkin.

## Chuqurroq: kalit, cheklovlar va pruning

### Partition kaliti va unique cheklov

Kalitni tanlash eng muhim qaror. Hujjat maslahati: so'rovlarning `WHERE` shartida eng ko'p uchraydigan ustun yoki ustunlar to'plamini tanlang, va ma'lumotni o'chirish rejasini hisobga oling (hammasini birdan o'chiriladigan ma'lumot bitta partition'da bo'lsin). Kalit boshqa cheklovga ham bog'liq: **PRIMARY KEY va UNIQUE cheklovlar partition kalitining hamma ustunlarini o'z ichiga olishi kerak**. Sabab: indeks har partition'da alohida, global indeks yo'q. Shuning uchun `id` ning o'zi partition'lar orasida unique ekanligini PostgreSQL kafolatlay olmaydi, `(id, created_on)` juftligi esa kafolatlanadi (chunki `created_on` qiymati qaysi partition'ligini belgilaydi). Laboratoriyada bu xatoni ko'ramiz.

### Default partition va qatorlarning ko'chishi

Mos partition topilmasa INSERT xato beradi. **Default partition** (`partition of ... default`) boshqa partition'larga tushmagan hamma qatorni oladi: kutilmagan sanalarni yo'qotmaydi, lekin ikki xavf bor. Birinchisi, default'da ma'lumot to'planib ketadi va hech kim sezmaydi. Ikkinchisi, yangi partition qo'shilganda PostgreSQL default'ni skanerlab, yangi chegaraga tushadigan qator yo'qligini tekshiradi, shuning uchun katta default bu amalni sekinlashtiradi va bloklaydi (89-dars).

UPDATE kalit ustunini o'zgartirsa, qator partition'dan partition'ga **ko'chadi**: eski partition'dan o'chiriladi va yangisiga qo'shiladi. Natija to'g'ri, lekin narxi DELETE va INSERT narxi. Shuning uchun kalit sifatida kamdan-kam o'zgaradigan ustun tanlanadi.

### Partition pruning

Planner so'rov shartini partition chegaralari bilan solishtirib, mos kelmaydigan partition'larni plandan chiqaradi. Bu **partition pruning**, `enable_partition_pruning` (default `on`) boshqaradi. Ikki bosqich bor:

- **Plan vaqtida**: shart konstanta bo'lsa (`created_on = '2026-02-15'`), planner partition'larni rejalashtirishdayoq tashlaydi va EXPLAIN'da ular umuman ko'rinmaydi.
- **Bajarilish vaqtida**: qiymat rejalashtirishda noma'lum bo'lsa (parametrli so'rov, generic plan, ichki so'rov natijasi), executor qiymat ma'lum bo'lgach keraksiz partition'larni o'tkazib yuboradi. EXPLAIN ANALYZE'da `Subplans Removed: N` yoki `(never executed)` ko'rinadi.

Pruning faqat kalit ustuniga bog'liq shartlarda ishlaydi: `WHERE customer_id = 42` kalit bo'lmagan ustunga tegadi va hamma partition'ni o'qiydi. Kalit ustunida funksiya qo'llash (`date_trunc('month', created_on) = ...`) ham pruning'ni buzishi mumkin, shuning uchun diapazon shartini to'g'ridan-to'g'ri ustunga yozing.

### Partition soni

Hujjatdagi best practice: partition juda kam bo'lsa indekslar katta va keshdan foydalanish yomon; juda ko'p bo'lsa rejalashtirish uzayadi va xotira sarfi ortadi. Planner pruning ko'pchilik partition'ni olib tashlasa, bir necha ming partition'gacha yaxshi ishlaydi; pruning'dan keyin ko'p partition qolsa rejalashtirish uzayadi. Yana bir xavf: har partition'ning metama'lumoti o'ziga tegadigan har sessiyaning xotirasiga yuklanadi, shuning uchun ko'p sessiya ko'p partition'ga tegsa xotira sarfi vaqt o'tishi bilan oshadi. Sub-partitioning (partition ichida yana partition) yoki ko'p ustunli range kaliti ortiqcha partition soniga osongina olib keladi, shuning uchun ehtiyotkorlik tavsiya etiladi. Mijoz bo'yicha list partition qilib, mijozlar soni o'sib ketsa, hujjat hash'ni tavsiya etadi.

### Statistika va indekslar

Partitioned jadvalda tuple saqlanmagani uchun autovacuum uni qayta ishlamaydi, partition'larni esa oddiy jadval kabi ishlaydi. Natijada partitioned jadvalning o'zi uchun statistika avtomatik yig'ilmaydi va bu rejalar sifatiga ta'sir qilishi mumkin. Hujjat yechimini aytadi: jadval to'ldirilgach va ma'lumot taqsimoti sezilarli o'zgarganda `ANALYZE` ni partitioned jadvalga qo'lda ishga tushiring (mashqda `analyze orders` shuning uchun bor). Indekslar ham shunday: partitioned jadvaldagi indeks har partition'da alohida indeks yaratadi va yangi partition qo'shilganda unda ham o'zi yaratiladi (89-dars).

### Partition'lar orasida bog'liqliklar

Partition'lar oddiy jadval, shuning uchun ularga to'g'ridan-to'g'ri murojaat qilish mumkin: `select * from orders_2026_02`. Bu ba'zan foydali (bitta partition'ni tez tekshirish, bitta partition'ni alohida saqlash), lekin ilova kodida partition nomini yozish partitioning'ning asosiy afzalligini, ya'ni shaffoflikni, buzadi. Partition'ga to'g'ridan-to'g'ri yozish ham mumkin, lekin qator uning chegarasiga mos kelmasa xato beradi: chegara cheklovi partition'ning o'zida ham tekshiriladi. Bitta ma'lumotni ikki partition'ga bo'lish yoki ikkita partition'ni birlashtirish uchun PostgreSQL 19 hujjatlarida alohida buyruq yo'q: bunday o'zgartirish yangi partition yaratib, ma'lumotni ko'chirish va eskisini `DETACH` qilish orqali bajariladi (89-dars).

### Qaysi usulni tanlash

Vaqt bo'yicha o'sadigan jadvallar (buyurtmalar, hodisalar, log) uchun range tabiiy: yangi ma'lumot doim oxirgi partition'ga tushadi, eski partition'ni `DETACH` yoki `DROP` bilan bir lahzada olib tashlash mumkin. Cheklangan va barqaror qiymatlar to'plami uchun (mintaqa, hujjat turi) list mos. Hash kalit bo'yicha tekis taqsimlaydi: tabiiy diapazon yo'q, lekin partition'lar teng hajmda bo'ladi va bitta partition'ga hotspot tushmaydi; eskirgan ma'lumotni olib tashlash esa mumkin emas, chunki qatorlar vaqtga emas, hash'ga ko'ra tarqalgan. Ko'p ustunli range kaliti ham bor, lekin partition soni tez ko'payadi. Odatiy xato: vaqt bo'yicha o'chirish kerak bo'lgan jadvalni hash bilan bo'lish, yoki mijoz bo'yicha so'rov qiladigan jadvalni faqat vaqt bo'yicha bo'lish va har so'rovda hamma partition'ni o'qish.

## Misol: partition'lar va pruning

Birinchi blokda partitioned jadval, uchta oylik partition va default yaratiladi, 900 qator ularga tarqaladi. `pg_partition_tree` daraxtni, `tableoid::regclass` har qator qaysi partition'da ekanini, `pg_get_expr` chegarani ko'rsatadi.

```pg run
create table orders (
  id bigint,
  created_on date not null,
  amount numeric,
  primary key (id, created_on)
) partition by range (created_on);
create table orders_2026_01 partition of orders for values from ('2026-01-01') to ('2026-02-01');
create table orders_2026_02 partition of orders for values from ('2026-02-01') to ('2026-03-01');
create table orders_2026_03 partition of orders for values from ('2026-03-01') to ('2026-04-01');
create table orders_default partition of orders default;

insert into orders select g, date '2026-01-01' + (g % 90), g from generate_series(1, 900) g;
insert into orders values (9001, '2027-01-05', 1);
analyze orders;

select relid::text, parentrelid::text, isleaf, level from pg_partition_tree('orders') order by level, relid::text;
select tableoid::regclass as partition, count(*) from orders group by 1 order by 1;
select c.relname, pg_get_expr(c.relpartbound, c.oid) as bound
from pg_class c where c.relname ~ '^orders_[0-9d]' and c.relkind = 'r' order by 1;
```

```text
 relid          | parentrelid | isleaf | level
----------------+-------------+--------+-------
 orders         | NULL        | f      | 0
 orders_2026_01 | orders      | t      | 1
 orders_2026_02 | orders      | t      | 1
 orders_2026_03 | orders      | t      | 1
 orders_default | orders      | t      | 1
(5 rows)

 partition      | count
----------------+-------
 orders_2026_01 | 310
 orders_2026_02 | 280
 orders_2026_03 | 310
 orders_default | 1
(4 rows)

 relname        | bound
----------------+--------------------------------------------------
 orders_2026_01 | FOR VALUES FROM ('2026-01-01') TO ('2026-02-01')
 orders_2026_02 | FOR VALUES FROM ('2026-02-01') TO ('2026-03-01')
 orders_2026_03 | FOR VALUES FROM ('2026-03-01') TO ('2026-04-01')
 orders_default | DEFAULT
(4 rows)
```

Daraxtda ildiz `orders` (barg emas) va to'rtta barg. 900 qator `g % 90` bo'yicha 1-yanvardan 31-martgacha tarqalgan, 2027 yilgi qator esa default'ga tushdi. Endi pruning. Fevral diapazoni bo'yicha EXPLAIN, so'ng `enable_partition_pruning = off` bilan yana.

```pg run
create table orders (id bigint, created_on date not null, amount numeric, primary key (id, created_on)) partition by range (created_on);
create table orders_2026_01 partition of orders for values from ('2026-01-01') to ('2026-02-01');
create table orders_2026_02 partition of orders for values from ('2026-02-01') to ('2026-03-01');
create table orders_2026_03 partition of orders for values from ('2026-03-01') to ('2026-04-01');
insert into orders select g, date '2026-01-01' + (g % 90), g from generate_series(1, 900) g;
analyze orders;

explain (costs off) select * from orders where created_on >= '2026-02-01' and created_on < '2026-03-01';

set enable_partition_pruning = off;
explain (costs off) select * from orders where created_on >= '2026-02-01' and created_on < '2026-03-01';
```

```text
Seq Scan on orders_2026_02 orders
  Filter: ((created_on >= '2026-02-01'::date) AND (created_on < '2026-03-01'::date))

Append
  ->  Seq Scan on orders_2026_01 orders_1
        Filter: ((created_on >= '2026-02-01'::date) AND (created_on < '2026-03-01'::date))
  ->  Seq Scan on orders_2026_02 orders_2
        Filter: ((created_on >= '2026-02-01'::date) AND (created_on < '2026-03-01'::date))
  ->  Seq Scan on orders_2026_03 orders_3
        Filter: ((created_on >= '2026-02-01'::date) AND (created_on < '2026-03-01'::date))
```

Pruning yoqiq bo'lganda reja faqat `orders_2026_02` ni o'qiydi (Append ham yo'q, bitta bola qolgani uchun). O'chiq bo'lganda hamma uch partition `Append` ostida skanerlanadi va har biriga filtr qo'llanadi. Endi bajarilish vaqtidagi pruning: parametrli so'rovni generic plan bilan ishga tushiramiz, shunda qiymat rejalashtirishda noma'lum.

```pg run
create table orders (id bigint, created_on date not null, amount numeric, primary key (id, created_on)) partition by range (created_on);
create table orders_2026_01 partition of orders for values from ('2026-01-01') to ('2026-02-01');
create table orders_2026_02 partition of orders for values from ('2026-02-01') to ('2026-03-01');
create table orders_2026_03 partition of orders for values from ('2026-03-01') to ('2026-04-01');
insert into orders select g, date '2026-01-01' + (g % 90), g from generate_series(1, 900) g;
analyze orders;

set plan_cache_mode = force_generic_plan;
prepare q(date) as select * from orders where created_on = $1;
explain (costs off, analyze, buffers off, timing off, summary off) execute q('2026-02-15');
```

```text
Append (actual rows=10.00 loops=1)
  Subplans Removed: 2
  ->  Seq Scan on orders_2026_02 orders_1 (actual rows=10.00 loops=1)
        Filter: (created_on = $1)
        Rows Removed by Filter: 270
```

Reja Append ostida `Subplans Removed: 2` ko'rsatadi: bajarilish paytida `$1` ma'lum bo'ldi va ikki partition o'qilmadi. Endi ikkita xato: mos partition yo'q va noto'g'ri primary key.

```pg run
create table orders (id bigint, created_on date not null, amount numeric, primary key (id, created_on)) partition by range (created_on);
create table orders_2026_01 partition of orders for values from ('2026-01-01') to ('2026-02-01');
create table orders_2026_02 partition of orders for values from ('2026-02-01') to ('2026-03-01');
insert into orders values (1, '2026-03-05', 1);
```

```text
ERROR: no partition of relation "orders" found for row
DETAIL: Partition key of the failing row contains (created_on) = (2026-03-05).
```

Mart uchun partition ham, default ham yo'q, shuning uchun INSERT xato beradi. Ikkinchi xato partition kalitini o'z ichiga olmagan primary key:

```pg run
create table bad (id bigint primary key, created_on date) partition by range (created_on);
```

```text
ERROR: PRIMARY KEY constraint on partitioned table must include all partitioning columns
DETAIL: PRIMARY KEY constraint on table "bad" lacks column "created_on" which is part of the partition key.
```

PostgreSQL xato matnida sababini aytadi: partitioned jadvaldagi PRIMARY KEY hamma partition ustunlarini o'z ichiga olishi kerak. Va oxirgi tajriba: kalit o'zgarsa qator ko'chadi.

```pg run
create table orders (id bigint, created_on date not null, amount numeric, primary key (id, created_on)) partition by range (created_on);
create table orders_2026_01 partition of orders for values from ('2026-01-01') to ('2026-02-01');
create table orders_2026_02 partition of orders for values from ('2026-02-01') to ('2026-03-01');
insert into orders values (1, '2026-01-10', 1);
update orders set created_on = '2026-02-10' where id = 1;
select tableoid::regclass as partition, * from orders;
```

```text
 partition      | id | created_on | amount
----------------+----+------------+--------
 orders_2026_02 | 1  | 2026-02-10 | 1
(1 row)
```

Qator `orders_2026_02` ga ko'chdi: UPDATE uni Yanvar partition'idan olib, Fevralga qo'shdi. Endi mashq.

### Mashq: partition layout'ni tuzatish

Starter Yanvar va Mart partition'lari bor `orders`ni yaratadi (Fevral yo'q). Fevral va default partition'ni qo'shing, so'ng ikki qator kiriting. Tartibga e'tibor bering: qator partition mavjud bo'lgandan keyingina kerakli joyga tushadi.

```pg run
create table orders (
  id bigint,
  created_on date not null,
  amount numeric,
  primary key (id, created_on)
) partition by range (created_on);
create table orders_2026_01 partition of orders for values from ('2026-01-01') to ('2026-02-01');
create table orders_2026_03 partition of orders for values from ('2026-03-01') to ('2026-04-01');
insert into orders values
  (1, '2026-01-05', 10),
  (2, '2026-01-20', 20),
  (3, '2026-03-02', 30),
  (4, '2026-03-15', 40);

create view partition_report as
select c.relname::text as partition,
       pg_get_expr(c.relpartbound, c.oid) as bound,
       (select count(*) from orders o where o.tableoid = c.oid) as row_count
from pg_partition_tree('orders') t
join pg_class c on c.oid = t.relid
where t.isleaf;

select * from partition_report order by partition;
```

```pg test
select 'view to''rtta barg partition beradi' as test,
       (select count(*) from partition_report) = 4 as ok;
select 'Fevral partition chegarasi to''g''ri' as test,
       (select bound = 'FOR VALUES FROM (''2026-02-01'') TO (''2026-03-01'')' from partition_report where partition = 'orders_2026_02') as ok;
select 'default partition mavjud' as test,
       (select bound = 'DEFAULT' from partition_report where partition = 'orders_default') as ok;
select 'qatorlar: Yanvar 2, Fevral 1, Mart 2, default 1' as test,
       (select string_agg(partition || '=' || row_count, ',' order by partition) from partition_report)
         = 'orders_2026_01=2,orders_2026_02=1,orders_2026_03=2,orders_default=1' as ok;
select 'primary key partition kalitini o''z ichiga oladi' as test,
       (select i.indnatts = 2 from pg_index i where i.indrelid = 'orders'::regclass and i.indisprimary) as ok;
```

## Qachon qo'llamaslik kerak

- Jadval kichik bo'lsa (xotiraga sig'adigan hajm) partitioning foyda bermaydi, faqat murakkablik qo'shadi: har partition rejalashtirish va metama'lumot xarajati.
- So'rovlar partition kalitiga shart bermasa, har so'rov hamma partition'ni o'qiydi va planner ortiqcha ish qiladi: bunday jadvalda partitioning sekinlashtiradi.
- Boshqa ustun bo'yicha global unique cheklov kerak bo'lsa (masalan, faqat `id` unique), partitioning cheklov tufayli mos kelmaydi yoki uni ilova darajasida tekshirish kerak.
- Kalit ustuni tez-tez o'zgarsa, har UPDATE qatorni ko'chiradi.
- Partition'lar sonini juda ko'paytirmang (kunlik yoki soatlik partition va ko'p yillik tarix): rejalashtirish va xotira sarfi oshadi. Mijoz bo'yicha list partition qilishdan oldin mijozlar soni o'sishini o'ylang; hash tabiiyroq bo'lishi mumkin.
- Partitioning o'zi indeks yoki so'rov muammosini hal qilmaydi: avval oddiy indeks va statistika to'g'riligini tekshiring (36-49 va 53-darslar).

## Production'da

- Kelajak partition'larni oldindan yarating (masalan, bir necha oy oldinga), aks holda INSERT xato beradi yoki ma'lumot default'ga tushadi. Jarayonni avtomatlashtiring va monitoring qiling.
- Default partition qo'ying, lekin uning hajmini kuzating: u bo'sh bo'lishi kerak. Default'dagi qator partition yaratishda muammo tug'diradi (89-dars).
- Pruning ishlayotganini EXPLAIN bilan tekshiring: kalit ustuniga to'g'ridan-to'g'ri diapazon sharti yozing, ustunda funksiya qo'llamang. Parametrli so'rovlarda `Subplans Removed` ni qidiring.
- `enable_partition_pruning` ni o'chirmang; faqat tahlil uchun vaqtincha.
- Partition kalitini tanlashdan oldin PRIMARY KEY va UNIQUE talablarini tekshiring: keyin kalitni almashtirish butun jadvalni qayta yozishni talab qiladi.
- Partition'lardagi indekslar, autovacuum va statistika alohida bajariladi: `ANALYZE` partitioned jadvalga alohida chaqiriladi, autovacuum parent'ni o'zi tahlil qilmaydi, shuning uchun reja sifatini tekshiring (89-dars).
- Partition soni va rejalashtirish vaqtini o'lchang (`EXPLAIN` dagi Planning Time), ayniqsa pruning ishlamaydigan so'rovlarda.

## Xulosa

- Partitioned jadval faqat sxema va kalit; ma'lumot partition'larda. Usullar: range (vaqt), list (qiymatlar), hash (tekis taqsimlash).
- Range chegarasi quyi tomondan kiradi, yuqoridan kirmaydi; mos partition yo'q bo'lsa INSERT xato beradi, default partition buni oldini oladi, lekin to'planib qolishi mumkin.
- PRIMARY KEY va UNIQUE partition kalitining hamma ustunlarini o'z ichiga olishi shart; kalit o'zgarsa qator partition'lar orasida ko'chadi.
- Partition pruning kalit ustunidagi shartlar bo'yicha keraksiz partition'larni plan vaqtida yoki bajarilishda (`Subplans Removed`) chiqarib tashlaydi.
- Partition soni rejalashtirish va xotira sarfiga ta'sir qiladi: pruning bor bo'lsa bir necha mingga bardosh beradi, lekin ortiqchasi zarar.
