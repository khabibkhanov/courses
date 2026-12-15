---
n: 51
slug: explain-analyze
title: "EXPLAIN ANALYZE va BUFFERS"
summary: "EXPLAIN ANALYZE so'rovni haqiqatan bajaradi va har tugunga actual time, rows, loops qo'shadi. rows va vaqt har loop uchun o'rtacha (PostgreSQL 18 dan rows kasr bilan, rows=3.33), shuning uchun loops ga ko'paytiriladi. Rows Removed by Filter, Index Searches, Heap Blocks. BUFFERS (18 dan ANALYZE bilan default) shared hit/read/dirtied/written va Planning buffers'ni beradi. Baho va haqiqat farqi, yozuvchi buyruqlarni BEGIN ... ROLLBACK ichida o'lchash, o'lchash overhead'i va TIMING OFF."
duration: 55
sources:
  - id: pg-explain
    note: "Performance Tips, 'EXPLAIN ANALYZE' va 'Caveats': actual time va rows har loop uchun o'rtacha, loops, Rows Removed by Filter, Index Searches, Buffers; Planning va Execution time nimani o'z ichiga olishi; LIMIT va merge join tufayli baho va haqiqat farqi xato emasligi; o'lchash overhead'i"
  - id: pg-sql-explain
    note: "EXPLAIN buyrug'i: ANALYZE so'rovni bajaradi va yon ta'sirlar sodir bo'ladi (BEGIN ... ROLLBACK tavsiyasi), BUFFERS ANALYZE bilan default'da yoqiladi va shared/local/temp bloklarni hisoblaydi, TIMING, SUMMARY, SERIALIZE parametrlari"
  - id: rogov
    note: "Kitobning EXPLAIN ANALYZE va buffer statistikasi haqidagi qismi (PostgreSQL 14 bo'yicha) fon sifatida; bu darsdagi har bir fakt PostgreSQL 19 hujjati, PostgreSQL 18 release notes va laboratoriya natijasi bilan qayta tekshirilgan"
quiz:
  - q: "Nested Loop ichidagi Index Scan qatorida (actual time=0.003..0.003 rows=1.00 loops=500) yozilgan. Bu tugun jami nechta qator chiqargan va vaqt qanday o'qiladi?"
    options:
      - "1 ta qator va 0.003 ms: loops faqat ma'lumot uchun"
      - "500 ta qator, jami vaqt 1.5 ms: rows va actual time har loop uchun o'rtacha, loops ga ko'paytiriladi"
      - "500 ta qator, jami vaqt 0.003 ms: vaqt ko'paytirilmaydi"
      - "0.003 ta qator har loopda, ya'ni jami 1.5 qator"
    answer: 1
    explain: "rows va actual time bitta bajarilish (loop) uchun o'rtacha, planning cost'lari bilan solishtirish oson bo'lishi uchun. Jami qatorlar = rows * loops = 500, jami vaqt = actual time * loops = 1.5 ms. Shuning uchun kichik 0.003 ms ko'rinishi aldamchi bo'lishi mumkin: loops katta bo'lsa tugun asosiy vaqt sarfi bo'ladi."
  - q: "Seq Scan (cost=0.00..644.00 rows=150) (actual rows=3000.00 loops=1), Filter: ((id % 10) = 0). Baho 20 marta kam. Birinchi navbatda nima deb o'ylaysiz?"
    options:
      - "Jadval bloat bo'lgan, VACUUM FULL kerak"
      - "EXPLAIN ANALYZE xato son chiqargan, haqiqiy qator soni 150"
      - "work_mem kam, uni oshirish kerak"
      - "Planner ifoda (id % 10) uchun statistikaga ega emas va default selectivity (0.5%) ishlatgan; ifoda statistikasi yoki indeks kerak"
    answer: 3
    explain: "Planner ustun statistikasini id uchun biladi, lekin id % 10 ifodasi uchun yo'q va tenglik uchun default selectivity (0.5%, ya'ni 30000 * 0.005 = 150) ishlatadi. Ifoda bo'yicha indeks yaratilsa yoki ifoda statistikasi (55-dars) qo'shilsa, ANALYZE shu ifodani o'rganadi. Bloat va work_mem rows bahosiga ta'sir qilmaydi."
  - q: "Bir xil so'rov birinchi ishga tushirishda Buffers: shared hit=30 read=2, ikkinchisida shared hit=32 ko'rsatdi. Bu nimani bildiradi?"
    options:
      - "read keshdan tashqari (diskdan yoki OS keshidan) o'qilgan sahifa; ikkinchi ishga tushirishda ular shared_buffers'da edi, shuning uchun hammasi hit"
      - "Ikkinchi so'rov 2 ta sahifa kam o'qidi, demak planner yaxshiroq reja topdi"
      - "read yozilgan sahifalar, hit esa o'qilganlar"
      - "hit keshda topilmagan, read keshda topilgan sahifalar"
    answer: 0
    explain: "Jami 32 blok ikkala holatda ham bir xil: farq ularning qayerdan kelganida. hit shared_buffers'da topilgan blok, read esa uni buffer'ga yuklash kerak bo'lgan blok. Birinchi ishga tushirish keshni isitdi. Buffers sonlari qancha ish bajarilganini ko'rsatadi, ularni solishtirish vaqt o'lchovlaridan ishonchliroq."
  - q: "Production'da sekin UPDATE ni tekshirish uchun EXPLAIN ANALYZE UPDATE orders SET status = 'x' WHERE ... ishga tushirildi. Nima bo'ladi?"
    options:
      - "Faqat reja ko'rsatiladi, ma'lumot o'zgarmaydi"
      - "UPDATE bajariladi, lekin EXPLAIN uni avtomatik rollback qiladi"
      - "UPDATE bajariladi va commit bo'ladi: qatorlar o'zgaradi (xavfsiz sinash uchun BEGIN ... ROLLBACK)"
      - "Xato chiqadi, EXPLAIN ANALYZE yozuvchi buyruqlarni qabul qilmaydi"
    answer: 2
    explain: "ANALYZE buyruqni haqiqatan bajaradi. EXPLAIN faqat natija qatorlarini tashlaydi, yon ta'sirlarni emas, shuning uchun tranzaksiya autocommit rejimida tasdiqlanadi. BEGIN; EXPLAIN ANALYZE ...; ROLLBACK; usuli o'lchashga imkon beradi va ma'lumotni saqlaydi (lekin qulflar tranzaksiya tugaguncha ushlanadi va dead tuple'lar baribir paydo bo'ladi)."
  - q: "EXPLAIN ANALYZE da Limit tugunining ostidagi Index Scan cost'i rows=10 deydi, actual rows=2.00. Bu baho xatosimi?"
    options:
      - "Ha, planner qatorlar sonini 5 marta xato baholagan"
      - "Ha, ANALYZE qilish kerak"
      - "Yo'q: Limit 2 qatordan keyin so'rashni to'xtatdi, baho esa tugun oxirigacha ishlaganda uchun ko'rsatiladi"
      - "Yo'q: rows har doim actual rows dan kattaroq bo'ladi"
    answer: 2
    explain: "Hujjat shu holatni alohida ta'kidlaydi: LIMIT (va merge join) tufayli pastki tugun oxirigacha bajarilmaydi, baho esa to'liq bajarilish uchun. Bu baho xatosi emas. Baho xatosini solishtirishdan oldin tugun to'liq bajarilganini (loops va yuqoridagi Limit/Merge Join yo'qligini) tekshiring."
  - q: "Nested Loop tugunining Buffers: shared hit=639 read=4 qatori ikki bolaning (hit=3 va hit=636 read=4) yig'indisiga teng. Bu qanday qoida?"
    options:
      - "Tasodif: bolalar va ota alohida hisoblanadi"
      - "Ota tugun buffer soniga faqat o'z ishini yozadi"
      - "Buffers faqat eng yuqori tugunda to'g'ri ko'rsatiladi"
      - "Yuqori tugunning buffer soni uning barcha bolalarinikini o'z ichiga oladi"
    answer: 3
    explain: "Hujjatga ko'ra yuqori darajadagi tugunning blok soni uning hamma bolalarinikini o'z ichiga oladi (cost kabi). Shuning uchun tugunning o'z hissasini topish uchun ota sonidan bolalarnikini ayirish kerak. Ildiz tugunidagi Buffers butun so'rov sarfi."
  - q: "EXPLAIN ANALYZE da Execution Time 1.0 ms, ilova esa so'rovni 80 ms da oladi. Nima uchun farq bo'lishi mumkin?"
    options:
      - "EXPLAIN ANALYZE natijani tarmoq orqali yubormaydi va qiymatlarni matnga aylantirmaydi (SERIALIZE bilan o'lchash mumkin), planning va ilova vaqti ham kirmaydi"
      - "Execution Time faqat birinchi qatorgacha vaqt"
      - "EXPLAIN ANALYZE doim sekinroq ishlaydi, shuning uchun ilova tezroq bo'lishi kerak edi"
      - "Execution Time hamma parse va planning vaqtini ham o'z ichiga oladi"
    answer: 0
    explain: "Execution Time rejani bajarish vaqti: parse, rewrite, planning (Planning Time alohida), natijani matn shakliga o'tkazish va tarmoq uzatishni o'z ichiga olmaydi. SERIALIZE TEXT matnga aylantirish vaqtini ham o'lchaydi, tarmoqni esa hech qachon. Katta natija, TOAST qiymatlar yoki uzoq ulanish 80 ms ning asosiy qismi bo'lishi mumkin."
task:
  title: "Baho va haqiqatni moslashtirish"
  prompt: |
    Boshlang'ich kod `orders` jadvalini, `plan_vs_actual(q text)` yordamchi funksiyasini (u rejadagi `Plan Rows` va `Actual Rows` ni qaytaradi) va `id % 10 = 0` shartli so'rovni beradi. Bu so'rovda planner 150 qator kutadi, haqiqatda 3000 qator chiqadi.

    Vazifa: planner `id % 10` ifodasi uchun statistika yig'adigan qilib sozlang (ifoda bo'yicha indeks yarating) va `ANALYZE` ni qayta ishga tushiring, shunda baho haqiqatga yaqin bo'lsin (ikki baravardan farq qilmasin). Indeks `orders_mod10_idx` deb nomlansin. Tekshiruv funksiyani chaqirib bahoni haqiqiy son bilan solishtiradi va `pg_stats` da indeks ifodasi uchun satr borligini tekshiradi.
  lang: sql
  starter: |
    create table orders (
      id int primary key,
      customer_id int not null,
      status text not null,
      amount numeric(10,2) not null
    );
    insert into orders
    select g, g % 1000 + 1, 'paid', (g % 500) + 0.50
    from generate_series(1, 30000) g;
    analyze orders;

    create function plan_vs_actual(q text)
    returns table (plan_rows numeric, actual_rows numeric)
    language plpgsql as $$
    declare
      j json;
    begin
      execute 'explain (analyze, buffers off, timing off, format json) ' || q into j;
      return query select
        (j->0->'Plan'->>'Plan Rows')::numeric,
        (j->0->'Plan'->>'Actual Rows')::numeric;
    end $$;

    select * from plan_vs_actual('select * from orders where id % 10 = 0');
  solution: |
    create table orders (
      id int primary key,
      customer_id int not null,
      status text not null,
      amount numeric(10,2) not null
    );
    insert into orders
    select g, g % 1000 + 1, 'paid', (g % 500) + 0.50
    from generate_series(1, 30000) g;
    analyze orders;

    create function plan_vs_actual(q text)
    returns table (plan_rows numeric, actual_rows numeric)
    language plpgsql as $$
    declare
      j json;
    begin
      execute 'explain (analyze, buffers off, timing off, format json) ' || q into j;
      return query select
        (j->0->'Plan'->>'Plan Rows')::numeric,
        (j->0->'Plan'->>'Actual Rows')::numeric;
    end $$;

    create index orders_mod10_idx on orders ((id % 10));
    analyze orders;

    select * from plan_vs_actual('select * from orders where id % 10 = 0');
  solutionNotes: |
    - Planner `id % 10` ifodasi uchun statistikaga ega emas: `id` ustunining statistikasi ifoda natijasini tavsiflamaydi, shuning uchun tenglikka default selectivity (0.5%) beriladi va baho 30000 * 0.005 = 150 chiqadi.
    - Ifoda bo'yicha indeks yaratilganda `ANALYZE` indeks ifodasining qiymatlari bo'yicha ham statistika yig'adi (`pg_stats` da `tablename` indeks nomi, `attname = 'expr'`). Shundan keyin baho 3000 ga teng bo'ladi.
    - `analyze orders` ni indeksdan keyin chaqirish shart: indeks yaratilishining o'zi statistika to'ldirmaydi.
    - Muqobil yo'l: `create statistics ... on (id % 10) from orders` (55-dars). Bu mashqda indeks tanlangan, chunki test `pg_stats` ni shu indeks nomi bo'yicha tekshiradi.
  checklist:
    - "orders_mod10_idx indeksi (id % 10) ifodasi bo'yicha yaratilgan"
    - "indeksdan keyin ANALYZE ishga tushirilgan"
    - "pg_stats da indeks ifodasi uchun satr bor"
    - "plan_rows va actual_rows ikki baravar ichida"
---

## Muammo

Hisobot so'rovi kecha 200 ms da ishlardi, bugun 14 soniya. `EXPLAIN` rejada `Nested Loop` va `Index Scan` ko'rsatadi, hammasi yaxshi ko'rinadi, cost ham kichik. Lekin so'rov sekin. Oddiy `EXPLAIN` faqat planner nimani o'ylashini aytadi, haqiqatda nima bo'lganini emas. Bu darsda `EXPLAIN ANALYZE` va `BUFFERS` yordamida o'sha o'ylangan va haqiqatda sodir bo'lgan narsani yonma-yon qo'yamiz: qaysi tugun nechta qator qaytardi, necha marta ishladi, qancha sahifa o'qidi va baho qayerda haqiqatdan uzoqlashdi.

Ikkinchi xavf: `EXPLAIN ANALYZE` so'rovni haqiqatan bajaradi. `UPDATE` yoki `DELETE` ustida uni beparvo ishga tushirgan hamkasb production ma'lumotini o'zgartirib qo'ygan holatlar kam emas. Shuning uchun xavfsiz o'lchash qoidasi ham shu darsning bir qismi.

## Asosiy g'oya

### ANALYZE nimani qo'shadi

Oddiy `EXPLAIN` faqat rejalaydi (50-dars). `EXPLAIN ANALYZE` so'rovni oxirigacha bajaradi, natija qatorlarini tashlaydi va har tugunga ikkinchi qavs qo'shadi: `(actual time=0.021..3.676 rows=6000.00 loops=1)`.

- `actual time=A..B`: millisekundlarda birinchi qator chiqquncha va oxirgi qator chiqquncha bo'lgan vaqt, startup va total cost'ning haqiqiy analogi. Cost abstrakt birlikda, bu real vaqt, shuning uchun ular bir-biriga teng emas.
- `rows`: tugun **bir bajarilishda** chiqargan qatorlar soni.
- `loops`: tugun necha marta bajarilgan.

Muhim qoida: `rows` va `actual time` har loop uchun **o'rtacha**. Nested loop ning ichki tomoni tashqi tomondan kelgan har qator uchun qayta bajariladi, shuning uchun `rows=1.00 loops=500` jami 500 qator, `actual time=0.003` esa har bir bajarilish vaqti: jami 0.003 * 500 = 1.5 ms. Bu o'rtachalar bahoga mos qilib berilgan: planner ham cost va rows ni bitta bajarilish uchun hisoblaydi. Parallel so'rovda ham shunday: har worker alohida loop (60-darsda).

PostgreSQL 18 dan boshlab `rows` kasr bilan ko'rsatiladi (`rows=3.33`, butun bo'lsa `rows=6000.00`), chunki o'rtacha butun son bo'lmasligi mumkin. 18 dan oldingi versiyalarda bu son butun songa yaxlitlanardi, shuning uchun `rows` ni `loops` ga ko'paytirish aniq jami bermasdi.

### Qo'shimcha hisoblagichlar

- `Rows Removed by Filter: 24000`: `Filter` rad etgan qatorlar. U faqat kamida bitta qator rad etilgan bo'lsa chiqadi. Chiqargan qator (6000) va rad etilgan (24000) yig'indisi tugun skanerlagan qatorlar. Rad etilgan qator chiqarilgandan ko'p bo'lsa, shart indeksga o'tmayapti.
- `Index Searches: N`: indeksga necha marta tushilgan (18 dan, hamma loop yig'indisi). `IN (...)` ro'yxati yoki nested loop ichki indeks skanida N katta bo'ladi.
- `Heap Blocks: exact=30`: bitmap skanda heap'dan nechta sahifa o'qilgani.
- `Sort Method`, `Memory`, `Batches`: sort va hash tugunlarining xotira sarfi (59-darsda).
- Planning va Execution time: planning vaqti parse va rewrite'ni o'z ichiga olmaydi; execution vaqti executor start/stop va ishga tushgan trigger'larni o'z ichiga oladi, parse va planning'ni emas.

### BUFFERS

`BUFFERS` bajarish davomida buffer manager (14-dars) bilan bo'lgan ishni sanaydi:

- `shared hit`: blok `shared_buffers` da topildi, diskka tushish kerak bo'lmadi.
- `shared read`: blok keshda yo'q edi va yuklandi (diskdan yoki operatsion tizim keshidan).
- `dirtied`: so'rov avval toza bo'lgan blokni o'zgartirdi. `written`: so'rov o'zi iflos blokni diskka yozishga majbur bo'ldi.
- `local` (vaqtinchalik jadvallar) va `temp` (sort, hash, Materialize fayllari): xuddi shu ko'rsatkichlar.

Qoida: yuqori tugunning buffer soni uning hamma bolalarinikini o'z ichiga oladi, shuning uchun ildizdagi `Buffers` butun so'rov sarfi. `ANALYZE` yozilsa `BUFFERS` PostgreSQL 18 dan o'zi yoqiladi (hujjat: ANALYZE bilan default, ANALYZE'siz default emas). Matn formatida nol qiymatlar yozilmaydi. `Planning:` bo'limidagi `Buffers` planning vaqtida katalogdan o'qilgan bloklar: birinchi so'rovda katalog sahifalari, keyingisida deyarli yo'q.

## Chuqurroq: baho va haqiqatni solishtirish

Ko'pchilik uchun asosiy ish: har tugunda `rows` (baho) va `rows * loops` (haqiqat) ni solishtirish. Baho haqiqatdan 10 va undan ko'p marta farq qilsa, planner noto'g'ri statistikaga tayanib qaror qilgan va shu tugun ustidagi tanlov (join turi, join tartibi, skan turi) sinovdan o'tmagan bo'ladi. Xato odatda quyi tugundan boshlanadi va yuqoriga tarqaladi, shuning uchun eng pastdagi birinchi katta farqni qidiring. Farq sabablari 53-55 darslarning mavzusi.

Hamma farq ham xato emas. Hujjat ikki holatni alohida eslatadi:

- `LIMIT` yoki shunga o'xshash tugun yuqorida so'rashni to'xtatsa, pastki tugun oxirigacha bajarilmaydi. Baho to'liq bajarilish uchun, haqiqiy son esa to'xtatilgani uchun kam. Bu xato emas.
- Merge join bir kirishni to'liq o'qimay to'xtashi mumkin, tashqi tomonda takroriy kalitlar bo'lsa ichki qatorlar qayta o'qiladi va `EXPLAIN ANALYZE` ularni yangi qator sifatida sanaydi, shuning uchun ichki tomonning `actual rows` i haqiqiy qatorlardan katta chiqishi mumkin.

Vaqt o'lchovlarining ishonchliligi haqida: har tugun uchun soatni o'qish `EXPLAIN ANALYZE` ni sekinlashtiradi, ayniqsa `gettimeofday()` sekin bo'lgan mashinalarda. Faqat qator sonlari kerak bo'lsa, `TIMING OFF` bilan soatsiz o'lchang: natijada `actual time` yo'qoladi, qator soni va buffer'lar qoladi, umumiy `Execution Time` esa baribir o'lchanadi. Natija ilovaga yuborilmaydi va matnga o'tkazilmaydi (agar `SERIALIZE` yozilmasa), shuning uchun katta natijali yoki katta TOAST qiymatli so'rovda ilova ko'rgan vaqt reja vaqtidan ancha katta bo'ladi.

### Yozuvchi buyruqlar

`INSERT`, `UPDATE`, `DELETE`, `MERGE`, `CREATE TABLE AS` va `EXECUTE` ni `ANALYZE` bilan o'lchasangiz, ular haqiqatan bajariladi. Tranzaksiya yopilmaguncha ma'lumot o'zgargan bo'lib turadi, shuning uchun o'lchash `BEGIN; EXPLAIN ANALYZE ...; ROLLBACK;` ichida qilinadi. `ROLLBACK` o'zgarishni qaytaradi, lekin yozilgan tuple versiyalari dead tuple bo'lib qoladi, qulflar tranzaksiya oxirigacha ushlanadi, trigger'lar ishlaydi (tashqi tizimga yozuvchi trigger'ni rollback qaytarmaydi). Yozuvchi tugun (`Update on orders`) vaqtining katta qismini oladi, lekin planner uning narxini cost'ga qo'shmaydi: hujjatga ko'ra bu ish har qanday to'g'ri reja uchun bir xil.

## Misol: haqiqat va bahoni laboratoriyada ko'ramiz

Birinchi blokda buffer'lar, baho xatosi va keshning isishi. `VACUUM ANALYZE` jadvalni o'qishga tayyorlaydi: hint bit'lar qo'yiladi va statistika to'planadi, shuning uchun keyingi o'lchovlar toza (12-darsda ko'rgan visibility map ham to'ladi).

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
create index orders_customer_idx on orders (customer_id);

vacuum analyze customers;
vacuum analyze orders;

explain analyze select * from orders where status = 'new';

explain (analyze, buffers off, timing off) select * from orders where id % 10 = 0;

explain analyze select * from orders where customer_id = 77;

explain analyze select * from orders where customer_id = 77;
```

```text
Seq Scan on orders  (cost=0.00..569.00 rows=6000 width=23) (actual time=0.020..3.600 rows=6000.00 loops=1)
  Filter: (status = 'new'::text)
  Rows Removed by Filter: 24000
  Buffers: shared hit=194
Planning:
  Buffers: shared hit=33
Planning Time: 0.287 ms
Execution Time: 5.435 ms

Seq Scan on orders  (cost=0.00..644.00 rows=150 width=23) (actual rows=3000.00 loops=1)
  Filter: ((id % 10) = 0)
  Rows Removed by Filter: 27000
Planning Time: 0.103 ms
Execution Time: 1.663 ms

Bitmap Heap Scan on orders  (cost=4.52..84.98 rows=30 width=23) (actual time=0.046..0.067 rows=30.00 loops=1)
  Recheck Cond: (customer_id = 77)
  Heap Blocks: exact=30
  Buffers: shared hit=30 read=2
  ->  Bitmap Index Scan on orders_customer_idx  (cost=0.00..4.51 rows=30 width=0) (actual time=0.032..0.032 rows=30.00 loops=1)
        Index Cond: (customer_id = 77)
        Index Searches: 1
        Buffers: shared read=2
Planning Time: 0.060 ms
Execution Time: 0.084 ms

Bitmap Heap Scan on orders  (cost=4.52..84.98 rows=30 width=23) (actual time=0.017..0.036 rows=30.00 loops=1)
  Recheck Cond: (customer_id = 77)
  Heap Blocks: exact=30
  Buffers: shared hit=32
  ->  Bitmap Index Scan on orders_customer_idx  (cost=0.00..4.51 rows=30 width=0) (actual time=0.008..0.008 rows=30.00 loops=1)
        Index Cond: (customer_id = 77)
        Index Searches: 1
        Buffers: shared hit=2
Planning Time: 0.045 ms
Execution Time: 0.049 ms
```

Birinchi reja: `rows=6000.00 loops=1`, baho aniq mos. `Rows Removed by Filter: 24000`: 6000 + 24000 = 30000 qator skanerlangan. `Buffers: shared hit=194` jadvalning hamma 194 sahifasi (50-darsdagi `relpages`) keshdan o'qilgan, bitta ham `read` yo'q. `Planning: Buffers: shared hit=33` birinchi planning'da katalog sahifalari; keyingi so'rovlarda katalog keshda va bu qator chiqmaydi.

Ikkinchi reja baho xatosini ko'rsatadi: `rows=150` va `actual rows=3000.00`. Ifoda `id % 10` uchun statistika yo'q, shuning uchun tenglik 0.5% deb olingan: 30000 * 0.005 = 150. (Cost 644 = 494 + 30000 * 2 * 0.0025: ikki operator, `%` va `=`.) `buffers off, timing off` bilan faqat qator sonlari qoldi: bu shakl testda ham qulay. Uchinchi va to'rtinchi reja bir xil so'rov: birinchisida `Buffers: shared hit=30 read=2`, ikkinchisida `shared hit=32`. Ish miqdori (32 blok) bir xil, lekin birinchi marta indeksning ikki sahifasi keshda yo'q edi (`read=2`), ikkinchi marta hammasi `hit`. Vaqtni emas, buffer'larni solishtiring: bu qaysi bosqichda disk ishlayotganini ko'rsatadi.

Endi `loops`: nested loop ichki tomoni tashqi tomonning har qatori uchun bajariladi. `enable_hashjoin` va `enable_mergejoin` ni o'chirib nested loop'ni majburlaymiz (muqobil rejani ko'rish usuli, 52-darsda).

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
create index orders_customer_idx on orders (customer_id);

vacuum analyze customers;
vacuum analyze orders;

set enable_hashjoin = off;
set enable_mergejoin = off;

explain analyze
select o.id, c.name
from customers c join orders o on o.customer_id = c.id
where c.city = 'Buxoro' and c.id < 100;
```

```text
Nested Loop  (cost=3.79..757.93 rows=600 width=13) (actual time=0.093..1.069 rows=600.00 loops=1)
  Buffers: shared hit=639 read=4
  ->  Index Scan using customers_pkey on customers c  (cost=0.28..10.26 rows=20 width=13) (actual time=0.037..0.059 rows=20.00 loops=1)
        Index Cond: (id < 100)
        Filter: (city = 'Buxoro'::text)
        Rows Removed by Filter: 79
        Index Searches: 1
        Buffers: shared hit=3
  ->  Bitmap Heap Scan on orders o  (cost=3.52..37.08 rows=30 width=8) (actual time=0.009..0.030 rows=30.00 loops=20)
        Recheck Cond: (c.id = customer_id)
        Heap Blocks: exact=600
        Buffers: shared hit=636 read=4
        ->  Bitmap Index Scan on orders_customer_idx  (cost=0.00..3.51 rows=30 width=0) (actual time=0.005..0.005 rows=30.00 loops=20)
              Index Cond: (customer_id = c.id)
              Index Searches: 20
              Buffers: shared hit=36 read=4
Planning:
  Buffers: shared hit=55
Planning Time: 0.620 ms
Execution Time: 1.254 ms
```

Tashqi tomon (`customers`) bir marta (`loops=1`) 20 qator chiqardi: `Rows Removed by Filter: 79` ko'rsatadi, `id < 100` shartini indeks topdi, `city` esa filtr qildi, 99 qatordan 20 tasi qoldi. Ichki tomon `Bitmap Heap Scan on orders` `loops=20`, har loopda `rows=30.00`: jami 20 * 30 = 600 qator, va ota `Nested Loop` ning `rows=600.00` i aynan shu. `Index Searches: 20` har loop uchun bitta qidiruv. `Heap Blocks: exact=600` hamma loop'larning yig'indisi: har qator alohida sahifada. Buffer'lar kumulyativ: `Nested Loop` ning `shared hit=639 read=4` i ikki bolasining (`hit=3` va `hit=636 read=4`) yig'indisi.

Uchinchi blok: `ANALYZE` yozuvchi buyruqni haqiqatan bajarishi.

```pg run
create table orders (id int primary key, status text not null);
insert into orders
select g, case when g % 20 = 0 then 'cancelled' else 'paid' end
from generate_series(1, 30000) g;
analyze orders;

begin;

explain (analyze, buffers off, timing off, summary off)
delete from orders where status = 'cancelled';

select count(*) as bir_tranzaksiya_ichida from orders;

rollback;

select count(*) as rollbackdan_keyin from orders;
```

```text
Delete on orders  (cost=0.00..538.00 rows=0 width=0) (actual rows=0.00 loops=1)
  ->  Seq Scan on orders  (cost=0.00..538.00 rows=1500 width=6) (actual rows=1500.00 loops=1)
        Filter: (status = 'cancelled'::text)
        Rows Removed by Filter: 28500

 bir_tranzaksiya_ichida
------------------------
 28500
(1 row)

 rollbackdan_keyin
-------------------
 30000
(1 row)
```

Reja `Delete on orders` ostida `Seq Scan` ni ko'rsatadi: haqiqatan 1500 qator o'chirildi (`actual rows=1500.00` skan tugunida), tranzaksiya ichida jadvalda 28500 qator qoldi. `ROLLBACK` dan keyin 30000 qaytdi. Yozuvchi tugunning o'zida `rows=0`: `DELETE` ichki qatorlarni qaytarmaydi, `RETURNING` bo'lsa qaytaradi.

### Mashq: bahoni haqiqatga moslash

Starter jadvalni, `plan_vs_actual` funksiyasini va noto'g'ri baholanadigan so'rovni beradi. Vazifa: planner `id % 10` ifodasini o'rgansin.

```pg run
create table orders (
  id int primary key,
  customer_id int not null,
  status text not null,
  amount numeric(10,2) not null
);
insert into orders
select g, g % 1000 + 1, 'paid', (g % 500) + 0.50
from generate_series(1, 30000) g;
analyze orders;

create function plan_vs_actual(q text)
returns table (plan_rows numeric, actual_rows numeric)
language plpgsql as $$
declare
  j json;
begin
  execute 'explain (analyze, buffers off, timing off, format json) ' || q into j;
  return query select
    (j->0->'Plan'->>'Plan Rows')::numeric,
    (j->0->'Plan'->>'Actual Rows')::numeric;
end $$;

select * from plan_vs_actual('select * from orders where id % 10 = 0');
```

```pg test
select 'orders_mod10_idx indeksi mavjud' as test,
       exists (select 1 from pg_indexes where indexname = 'orders_mod10_idx') as ok;
select 'indeks (id % 10) ifodasi bo''yicha' as test,
       exists (select 1 from pg_indexes where indexname = 'orders_mod10_idx' and indexdef like '%(id % 10)%') as ok;
select 'pg_stats da indeks ifodasi uchun satr bor' as test,
       exists (select 1 from pg_stats where tablename = 'orders_mod10_idx') as ok;
select 'baho haqiqatning yarmidan kam emas' as test,
       (select plan_rows from plan_vs_actual('select * from orders where id % 10 = 0')) >=
       (select actual_rows from plan_vs_actual('select * from orders where id % 10 = 0')) / 2 as ok;
select 'baho haqiqatdan ikki baravardan ko''p emas' as test,
       (select plan_rows from plan_vs_actual('select * from orders where id % 10 = 0')) <=
       (select actual_rows from plan_vs_actual('select * from orders where id % 10 = 0')) * 2 as ok;
```

## Qachon qo'llamaslik kerak

- Production'dagi yozuvchi buyruqda `ROLLBACK`siz `EXPLAIN ANALYZE` ishlatmang. `ROLLBACK` bilan ham u qatorlarni qulflaydi, WAL yozadi, trigger'larni ishga tushiradi va dead tuple qoldiradi. Katta `UPDATE` ni shunday o'lchash o'sha UPDATE'ning to'liq narxini to'laydi.
- Bitta o'lchovga ishonmang. Birinchi ishga tushirish keshni isitadi, ikkinchisi tezroq. Vaqtlarni emas, `shared hit` va `shared read` ni solishtiring va bir necha marta takrorlang. Vaqt o'lchovlari ham mashinaning yuklanishiga bog'liq (laboratoriyadagi PGlite vaqtlari real server tezligi emas).
- `EXPLAIN ANALYZE` vaqti ilova ko'rgan vaqt emas. Planning, tarmoq va matnga aylantirish unga kirmaydi (`SERIALIZE` oxirgisini o'lchaydi). Ilova 80 ms ko'rsa, reja 1 ms bo'lishi mumkin.
- Uzoq ishlaydigan so'rovni `EXPLAIN ANALYZE` bilan ishga tushirish uni ikki marta uzoq qilmaydi, lekin o'sha qulf va xotirani oladi. Bunday so'rov uchun avval oddiy `EXPLAIN` va `auto_explain` (64-dars) ma'qul.
- Baho va haqiqat farqini ko'rgan zahoti "statistika eskirgan" deb xulosa chiqarmang. Avval `LIMIT`, merge join va `loops` ta'sirini istisno qiling, keyin sababni qidiring (53-55 darslar).

## Production'da

- Sekin so'rovni `pg_stat_statements` bilan toping, keyin `EXPLAIN (ANALYZE, BUFFERS)` ni production'ga yaqin ma'lumotda ishga tushiring. Tranzaksiya ichidagi yozuvchi buyruqlar uchun `BEGIN ... ROLLBACK`.
- Reja o'qish tartibi: (1) ildizdagi `Execution Time` va `Buffers`, (2) eng ko'p vaqt oladigan tugun (o'z vaqti = tugun vaqti minus bolalar vaqti, ko'paytirilgan `loops` bilan), (3) har tugunda `rows` va `rows * loops` farqi, (4) `Rows Removed by Filter` katta tugunlar, (5) `shared read` va `temp` buffer'lari.
- `shared read` katta bo'lsa, so'rov diskka tayanadi: keshni isitish yoki indeks/so'rovni qisqartirish masalasi. `temp read/written` bo'lsa, sort yoki hash `work_mem` ga sig'magan (59-dars).
- `EXPLAIN (ANALYZE, BUFFERS, TIMING OFF)` vaqt o'lchash overhead'i ishonchsiz bo'lganda yoki faqat qator sonlari kerak bo'lganda ishlatiladi.
- Takrorlanuvchi muammolar uchun `auto_explain` (64-dars) rejani real yuklanishda yozib boradi.

## Xulosa

- `EXPLAIN ANALYZE` so'rovni haqiqatan bajaradi: yozuvchi buyruqlarni `BEGIN ... ROLLBACK` ichida o'lchang.
- `rows` va `actual time` har loop uchun o'rtacha; jami uchun `loops` ga ko'paytiring. PostgreSQL 18 dan `rows` kasr bilan, `Index Searches` qatori ham bor.
- `BUFFERS` (ANALYZE bilan default) `shared hit/read/dirtied/written` ni beradi; ota tugun sonlari bolalarniki bilan birga. Buffer'lar vaqtdan barqarorroq o'lchov.
- Asosiy tekshiruv: har tugunda baho (`rows`) va haqiqat (`rows * loops`) farqi; eng pastdagi katta farq xatoning manbai. `LIMIT` va merge join tufayli farq xato bo'lmasligi mumkin.
- `Execution Time` planning, tarmoq va matnga aylantirishni o'z ichiga olmaydi; o'lchash overhead'i uchun `TIMING OFF`.
- Keyingi dars: baholar va cost'lar qayerdan keladi, ya'ni cost modeli va `seq_page_cost`, `random_page_cost`, `cpu_*` parametrlari.
