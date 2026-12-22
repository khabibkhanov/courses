---
n: 52
slug: cost-modeli
title: "Cost modeli: seq_page_cost, random_page_cost va cpu_* parametrlar"
summary: "Planner har reja uchun cost'ni besh parametr bilan hisoblaydi: seq_page_cost (1.0), random_page_cost (4.0), cpu_tuple_cost (0.01), cpu_index_tuple_cost (0.005), cpu_operator_cost (0.0025); effective_cache_size indeks narxiga ta'sir qiladi. Seq scan cost'i relpages va reltuples'dan, sort cost'i N log2 N dan qayta hisoblanadi, B-tree startup cost'i daraxt balandligidan chiqadi. random_page_cost'ni o'zgartirish rejani seq scan'dan bitmap va index scan'ga o'tkazadi; enable_* sozlamalari yo'lni o'chirmaydi, jarimalaydi (Disabled: true)."
duration: 55
sources:
  - id: pg-query-config
    note: "Server sozlamalari 'Query Planning': planner cost konstantalari (seq_page_cost 1.0, random_page_cost 4.0 va uning izohi, cpu_tuple_cost 0.01, cpu_index_tuple_cost 0.005, cpu_operator_cost 0.0025), effective_cache_size 4GB, enable_* sozlamalari yo'lni to'liq taqiqlamasligi"
  - id: selinger
    note: "System R optimizatorining klassik maqolasi: cost = I/O sahifalari + W * (CPU chaqiruvlari) formulasi va eng arzon yo'lni tanlash g'oyasi; PostgreSQL'ning cost modeli shu g'oyaning avlodi, bu darsdagi sonlar esa PostgreSQL 19 manba kodi (costsize.c, selfuncs.c) va laboratoriya bilan tekshirilgan"
  - id: rogov
    note: "Kitobning cost va tanlash bo'limlari (PostgreSQL 14 bo'yicha) fon sifatida; bu darsdagi formulalar PostgreSQL 19 manba kodi va laboratoriya natijasi bilan qayta tekshirilgan"
quiz:
  - q: "Production'da jadvalda indeks bor, lekin so'rov Seq Scan ishlatyapti. Kimdir SET enable_seqscan = off berdi va reja Index Scan'ga o'tdi, ammo uning cost'i seq scan'dan yuqori. Bu nimani anglatadi?"
    options:
      - "Planner xato qilgan: Index Scan tanlangani indeks aslida tezroqligini isbotlaydi"
      - "Seq scan arzonroq deb topilgan, off esa uni jarimalab indeksga o'tkazgan"
      - "off seq scan'ni butunlay taqiqlaydi va planner boshqa yo'lni baholay olmaydi"
      - "off holatida indeks cost'i boshqa birlikda hisoblanadi, solishtirib bo'lmaydi"
    answer: 1
    explain: "enable_* sozlamalari yo'lni taqiqlamaydi: PostgreSQL 19 da o'chirilgan tugun ega bo'lgan yo'l (rejada Disabled: true) boshqa yo'llardan yomonroq hisoblanadi, ya'ni avval o'chirilgan tugunlar soni, keyin cost taqqoslanadi. Shuning uchun uni muqobil rejaning narxini ko'rish uchun ishlating, lekin real baho emas deb biling. Real tuzatish esa cost parametrlari yoki statistika."
  - q: "Bitta jadvalda Seq Scan (cost=0.00..570.00) hisoblangan. relpages=195, reltuples=30000, cpu_operator_cost=0.0025, filtrda bitta shart bor. 570 qanday chiqadi?"
    options:
      - "195 * 4.0 + 30000 * (0.01 + 0.0025)"
      - "195 * 1.0 + 30000 * 0.01 + 0.0025"
      - "195 * 1.0 + 30000 * (0.01 + 0.0025)"
      - "195 * 1.0 + 30000 * (0.005 + 0.0025)"
    answer: 2
    explain: "Seq scan = sahifalar * seq_page_cost + qatorlar * (cpu_tuple_cost + shart narxi). Bitta shart har qator uchun bitta operator chaqiruvi: cpu_operator_cost. 195 + 375 = 570. 195 * 4.0 bilan boshlanadigan formula sahifalarga random_page_cost qo'llaydi. 0.0025 bir marta qo'shilgan formulada shart narxi qatorlarga ko'paytirilmagan (natija 495 atrofida). 0.005 li formulada cpu_tuple_cost (0.01) o'rniga cpu_index_tuple_cost qiymati olingan."
  - q: "Jadval SSD'da va butunlay RAM'ga sig'adi. DBA random_page_cost'ni 4.0 dan 1.1 ga tushirdi. Eng ehtimoliy oqibat nima?"
    options:
      - "Indeks va bitmap skan ko'payadi: tasodifiy o'qish arzonlashadi"
      - "Seq scan'lar tezlashadi: endi har bir sahifa o'qishi bir xil narxda bo'ladi"
      - "shared_buffers kattalashadi va ko'proq indeks sahifalari keshda qoladi"
      - "Hech narsa o'zgarmaydi: random_page_cost indeks qurishga ta'sir qiladi"
    answer: 0
    explain: "random_page_cost seq_page_cost'ga nisbatan beriladi va indeks/bitmap yo'llarining heap sahifalarini o'qish narxini belgilaydi. Uni pasaytirish indeks yo'llarini arzon qiladi, seq scan cost'i esa o'zgarmaydi (laboratoriyada 570 qoldi). Parametr real I/O ni tezlashtirmaydi, faqat planner tanlovini o'zgartiradi."
  - q: "Hujjat random_page_cost default'ini (4.0) nimaga asoslab tushuntiradi?"
    options:
      - "Magnit disklarda tasodifiy o'qish ketma-ket o'qishdan aynan 4 marta sekin"
      - "4.0 zamonaviy SSD'larda o'lchangan tasodifiy va ketma-ket tezlik nisbati"
      - "4.0 qiymati 8 KB sahifa OS'ning 2 KB blokidan 4 marta kattaligidan chiqadi"
      - "Aslida 4 martadan qimmat, ammo ko'p o'qishlar keshdan deb olinadi"
    answer: 3
    explain: "Hujjatga ko'ra tasodifiy o'qish odatda to'rt martadan ancha qimmat, lekin default past, chunki indeksli o'qishlarning aksariyati keshda bo'ladi deb olinadi. Bazaning hammasi keshda bo'lsa pasaytirish, keshda kam bo'lsa oshirish mantiqiy. Qiymatni uskuna tezligi emas, keshga tushish ehtimoli belgilaydi."
  - q: "Sort cost'i: kirish (Seq Scan) 495, Sort (cost=2725.90..2800.90 rows=30000). Sort'ning startup cost'iga 2230.90 qanday qo'shildi?"
    options:
      - "N log2 N taqqoslash, har biri 2 * cpu_operator_cost narxida hisoblanadi"
      - "30000 * cpu_tuple_cost * 7: har qator saralashda yetti marta o'qiladi"
      - "Saralanadigan sahifalar soni * random_page_cost: tasodifiy o'qishlar narxi"
      - "work_mem hajmidan: ajratilgan har kilobayt xotira uchun CPU narxi olinadi"
    answer: 0
    explain: "Xotirada sort uchun planner N log2 N taqqoslashni va har taqqoslash uchun 2 * cpu_operator_cost ni oladi: 30000 * 14.87 * 0.005 = 2230.90. Total esa yana cpu_operator_cost * N = 75 qo'shadi (2800.90). work_mem faqat sort diskka to'kiladimi-yo'qmi, shuni hal qiladi (59-dars), xotirada sortning shakli o'zgarmaydi."
  - q: "Laboratoriyada user_id < 1500 so'rovi random_page_cost = 4.0 da Seq Scan (570.00), 2.0 da Bitmap Heap Scan (534.84), 1.1 da Index Scan (495.75) bo'ldi. Bu qaysi xulosani tasdiqlaydi?"
    options:
      - "Index Scan istalgan so'rovda bitmap va seq scan'dan arzon yo'l bo'ladi"
      - "Tanlov cost parametrlariga sezgir: qiymat o'zgarsa, yo'l o'zgaradi"
      - "random_page_cost 2.0 dan past qo'yilmasligi kerak, aks holda reja buziladi"
      - "Bitmap skan random_page_cost 2.0 ga teng bo'lgandagina ishlay oladi"
    answer: 1
    explain: "Uchala yo'lning cost'lari bir-biriga yaqin (570 va 570.84 farqi 1 birlik), shuning uchun parametrning kichik o'zgarishi tanlovni o'zgartiradi. Bu 'to'g'ri' qiymat yo'qligini ham ko'rsatadi: parametrni haqiqiy keshga tushish ehtimoliga moslab, so'ng EXPLAIN ANALYZE bilan yo'llarni solishtirish kerak."
  - q: "B-tree indeksdagi Index Scan (id = 100) startup cost'i 0.29. Bu qaysi qismdan chiqadi?"
    options:
      - "Birinchi heap sahifasini o'qish narxidan (random_page_cost ulushi)"
      - "Kutilayotgan qator sonining kvadrat ildizini CPU narxiga ko'paytirishdan"
      - "Daraxt ildizidan bargiga tushishdagi CPU xarajatlarining bahosidan"
      - "Planner istalgan indeks skaniga qo'yadigan o'zgarmas 0.29 qiymatidan"
    answer: 2
    explain: "B-tree uchun startup cost - indeks bo'ylab tushish: ikkilik qidiruv taqqoslashlari (ceil(log2(30000)) = 15 ta) va har daraxt sathidagi sahifa uchun 50 * cpu_operator_cost. 30000 qatorli indeksda balandlik 1: 15 * 0.0025 + 2 * 50 * 0.0025 = 0.2875, ya'ni 0.29. Heap sahifasi startup'ga emas, run cost'iga kiradi."
task:
  title: "Seq scan cost'ini qayta hisoblash"
  prompt: |
    Boshlang'ich kod `payments` jadvalini, `plan_total(q text)` yordamchi funksiyasini (u so'rov rejasining ildiz total cost'ini qaytaradi) va `answer` view'sini yaratadi. View ikki ustun beradi: `plan_cost` (planner ko'rsatgan total cost) va `formula_cost` (shu cost'ni `pg_class` va sozlamalardan qayta hisoblash). Ikkinchi ustundagi formula noto'g'ri.

    Vazifa: `answer` view'sini `create or replace view` bilan to'g'rilang, shunda `formula_cost` `status = 'failed'` filtrli `select * from payments` so'rovining seq scan cost'iga teng bo'lsin: sahifalar soni `seq_page_cost` ga, qatorlar soni esa `cpu_tuple_cost` va bitta shart uchun `cpu_operator_cost` yig'indisiga ko'paytiriladi. Qiymatlar `pg_class` va `current_setting` dan olinsin, qo'lda yozilmasin.
  lang: sql
  starter: |
    create table payments (
      id int primary key,
      user_id int not null,
      status text not null,
      amount numeric(10,2) not null,
      paid_at date not null
    );
    insert into payments
    select g, g % 3000 + 1, case when g % 10 = 0 then 'failed' else 'ok' end, (g % 700) + 0.25,
           date '2025-01-01' + (g % 365)
    from generate_series(1, 30000) g;
    vacuum analyze payments;

    create function plan_total(q text) returns numeric
    language plpgsql as $$
    declare
      j json;
    begin
      execute 'explain (format json) ' || q into j;
      return (j->0->'Plan'->>'Total Cost')::numeric;
    end $$;

    create view answer as
    select
      plan_total('select * from payments where status = ''failed''') as plan_cost,
      (select relpages * current_setting('random_page_cost')::numeric
              + reltuples * current_setting('cpu_tuple_cost')::numeric
       from pg_class where relname = 'payments') as formula_cost;

    select * from answer;
  solution: |
    create table payments (
      id int primary key,
      user_id int not null,
      status text not null,
      amount numeric(10,2) not null,
      paid_at date not null
    );
    insert into payments
    select g, g % 3000 + 1, case when g % 10 = 0 then 'failed' else 'ok' end, (g % 700) + 0.25,
           date '2025-01-01' + (g % 365)
    from generate_series(1, 30000) g;
    vacuum analyze payments;

    create function plan_total(q text) returns numeric
    language plpgsql as $$
    declare
      j json;
    begin
      execute 'explain (format json) ' || q into j;
      return (j->0->'Plan'->>'Total Cost')::numeric;
    end $$;

    create or replace view answer as
    select
      plan_total('select * from payments where status = ''failed''') as plan_cost,
      (select relpages * current_setting('seq_page_cost')::numeric
              + reltuples * (current_setting('cpu_tuple_cost')::numeric
                             + current_setting('cpu_operator_cost')::numeric)
       from pg_class where relname = 'payments') as formula_cost;

    select * from answer;
  solutionNotes: |
    - Seq scan'ning disk qismi sahifalar soni (`relpages`) ning `seq_page_cost` ga ko'paytmasi. Starter `random_page_cost` ishlatgan: bu indeks va bitmap yo'llarining heap sahifalari uchun parametr, seq scan uchun emas.
    - CPU qismi har skanerlangan qator uchun `cpu_tuple_cost` va filtrdagi har bir operator uchun `cpu_operator_cost`. `status = 'failed'` bitta operator, shuning uchun qator narxi 0.01 + 0.0025.
    - Formula `relpages` va `reltuples` ga tayanadi, shuning uchun starter `VACUUM ANALYZE` qiladi: katalogdagi qiymatlar yangi bo'lishi kerak.
    - Natija: 195 * 1.0 + 30000 * 0.0125 = 570. Shartsiz `select *` uchun cost 495 bo'ladi (195 + 300).
  checklist:
    - "formula_cost seq_page_cost'dan foydalanadi, random_page_cost'dan emas"
    - "CPU qismi cpu_tuple_cost + cpu_operator_cost ni o'z ichiga oladi"
    - "Qiymatlar pg_class va current_setting'dan olingan"
    - "formula_cost plan_cost ga teng (570)"
---

## Muammo

Jadvalda `user_id` bo'yicha indeks bor, so'rov `WHERE user_id < 1500`, lekin reja `Seq Scan`. Jamoadan kimdir "indeks ishlatilmayapti, `enable_seqscan = off` qilib qo'yaylik" deydi. Boshqasi "diskimiz SSD, `random_page_cost` ni 1.1 qilish kerak" deydi. Uchinchisi tavsiya qiladigan qiymatni internetdan topgan. Ularning hech biri rejaning **nega** shunday tanlanganini aytmaydi.

Planner tasodifiy tanlamaydi: u har yo'l uchun cost hisoblaydi va eng arzonini oladi. Cost bir necha konstantadan va statistikadan chiqadi, shuning uchun uni qo'lda qayta hisoblash mumkin. Bu darsda shu hisobni ochamiz: parametrlar nima, seq scan, sort va indeks skan cost'i qanday chiqadi, `random_page_cost` nima uchun 4.0 va uni o'zgartirish rejani qanday o'zgartiradi, `enable_*` sozlamalari nima qiladi. Statistikaning o'zi (qatorlar soni qayerdan keladi) 53-darsning mavzusi.

## Asosiy g'oya

### Cost: bir necha konstantaning yig'indisi

Planner ish narxini ikki guruh bilan o'lchaydi: disk sahifalarini o'qish va CPU ishi. Barchasi bitta birlikda berilgan, an'anaviy ravishda ketma-ket bitta sahifani o'qish narxi (`seq_page_cost` = 1.0). Parametrlar `config.sgml` dagi default'lar bilan:

| Parametr | Default | Nimaning narxi |
|---|---|---|
| `seq_page_cost` | 1.0 | ketma-ket o'qiladigan bitta sahifa |
| `random_page_cost` | 4.0 | ketma-ket bo'lmagan tartibda o'qiladigan sahifa |
| `cpu_tuple_cost` | 0.01 | bitta qatorni qayta ishlash |
| `cpu_index_tuple_cost` | 0.005 | indeksdagi bitta yozuvni qayta ishlash |
| `cpu_operator_cost` | 0.0025 | bitta operator yoki funksiyani chaqirish |
| `effective_cache_size` | 4GB | bitta so'rov uchun mavjud kesh hajmi (faqat baholash uchun) |

`effective_cache_size` hech qanday xotira ajratmaydi: u faqat indeks narxini baholashda sahifa qayta o'qilganda keshda topilish ehtimolini belgilaydi. Katta qiymat indeks yo'llarini arzon qiladi. `parallel_setup_cost` (1000) va `parallel_tuple_cost` (0.1) parallel yo'llarga tegishli (60-darsda).

### Yo'llarni taqqoslash

Planner har jadval uchun bir nechta yo'lni (path) quradi: seq scan, har mos indeks bo'yicha index scan va bitmap scan. Har biriga startup va total cost beriladi. Yo'llar orasidan odatda eng arzon total cost saqlanadi, `LIMIT` va `EXISTS` kabi holatda esa startup narxi ham muhim (50-dars). Join'lar va ularning tartibi shu yo'llar ustiga quriladi (58-dars).

Muhim nozik joy `enable_*` sozlamalari. `enable_seqscan = off` seq scan'ni taqiqlamaydi: hujjatga ko'ra uni butunlay bostirib bo'lmaydi, faqat boshqa usul bo'lsa undan qochishga undaydi. PostgreSQL 19 da mexanizm shunday: o'chirilgan tugunli yo'l "o'chirilgan tugunlar soni" bo'yicha hisoblanadi va yo'llarni solishtirishda avval shu son, keyin cost qaraladi. O'chirilgan tugun rejada `Disabled: true` qatori bilan ko'rinadi. Shu sababli bu sozlamalar muqobil rejani ko'rish uchun yaxshi, doimiy tuzatish sifatida esa yomon.

## Chuqurroq: formulalar

### Seq scan

`costsize.c` dagi `cost_seqscan` ning mohiyati: disk qismi `relpages * seq_page_cost`, CPU qismi `reltuples * (cpu_tuple_cost + shart narxi)`. Shart narxi har shart operatori uchun `cpu_operator_cost` (funksiyaning o'z narxi bo'lsa, u ham). Startup cost nol. Shuning uchun seq scan narxi `random_page_cost` ga umuman bog'liq emas. Ikkala son (`relpages`, `reltuples`) `pg_class` dan, `ANALYZE` yoki `VACUUM` oxirgi marta yangilagan qiymatda olinadi (planner jadvalning joriy fayl o'lchamini ham tekshirib, sahifalar sonini shunga moslaydi, lekin laboratoriyadagi sodda holatda katalog qiymati bilan mos keladi).

### Sort

`cost_sort`/`cost_tuplesort`: xotirada sort uchun N log2 N taqqoslash, har taqqoslash `2 * cpu_operator_cost`, ustiga kirish tugunining total cost'i startup sifatida qo'shiladi. Run cost `cpu_operator_cost * N`. `LIMIT` bor bo'lsa va `N > 2K`, planner top-K bounded heap sort'ni baholaydi: taqqoslashlar N log2 (2K), bu 50-darsdagi kichik cost'ni tushuntiradi. Sort ma'lumotlari `work_mem` ga sig'masa, disk sahifalari ham hisobga olinadi (59-dars).

### Index scan va bitmap scan

B-tree indeksda startup cost indeksga tushish narxi: `ceil(log2(tuples)) * cpu_operator_cost` (ikkilik qidiruv) plus `(tree_height + 1) * 50 * cpu_operator_cost` (har sathdagi sahifa uchun CPU). Run cost ikki qismdan: indeks sahifalarini o'qish (`random_page_cost` * sahifalar) va heap sahifalarini o'qish. Heap sahifalari soni ikki chekka orasida: indeks tartibi jadvaldagi jismoniy tartibga mos kelsa (`correlation` 1 ga yaqin, 16-dars) sahifalar ketma-ket va arzon, mos kelmasa har qator alohida sahifaga to'g'ri kelishi mumkin va narx `random_page_cost` ga yaqinlashadi. Planner bu oraliqni `pg_stats.correlation` bilan interpolyatsiya qiladi, qayta o'qilgan sahifalar kesh ehtimolini esa `effective_cache_size` bo'yicha baholaydi.

Bitmap scan o'rtada: indeks avval hamma mos joylarni to'playdi, heap'ni esa sahifa tartibida bir marta o'qiydi. Shuning uchun u o'rtacha selectivity'da (jadvalning bir necha foizi) index scan va seq scan orasida yutadi. Uning cost'i ham `random_page_cost` ga bog'liq, lekin sahifalar soni kamayadi.

### random_page_cost nima uchun 4.0

Hujjat tushuntirishi qiziq: tasodifiy o'qish odatda to'rt martadan ancha qimmat, lekin default past qilingan, chunki indeks orqali o'qishlarning aksariyati keshda deb hisoblanadi; bundan tashqari tarmoq orqali ulangan saqlash kechikishi nisbiy farqni kamaytiradi. Demak default "magnit diskning tezligi" emas, "keshning o'rtacha ehtimoli". Bazaning hammasi RAM'ga sig'sa, `random_page_cost` ni pasaytirish (hatto `seq_page_cost` ga tenglash) mantiqiy, keshga tushish kam bo'lsa oshirish. `seq_page_cost` dan past qilish jismoniy ma'noga ega emas. Parametrni tablespace darajasida (`ALTER TABLESPACE ... SET (random_page_cost = ...)`) ham berish mumkin.

## Misol: formulalar va rejaning o'zgarishi

Avval seq scan va sort formulalarini `pg_class` va sozlamalardan qayta hisoblaymiz. `payments` jadvali: 30000 qator, `user_id` bo'yicha indeks, har 10-chi to'lov `failed`.

```pg run
create table payments (
  id int primary key,
  user_id int not null,
  status text not null,
  amount numeric(10,2) not null,
  paid_at date not null
);
insert into payments
select g, g % 3000 + 1,
       case when g % 10 = 0 then 'failed' else 'ok' end,
       (g % 700) + 0.25,
       date '2025-01-01' + (g % 365)
from generate_series(1, 30000) g;
create index payments_user_idx on payments (user_id);
vacuum analyze payments;

select relpages, reltuples from pg_class where relname = 'payments';

select relpages * current_setting('seq_page_cost')::numeric
     + reltuples * (current_setting('cpu_tuple_cost')::numeric + current_setting('cpu_operator_cost')::numeric) as seq_scan_formula
from pg_class where relname = 'payments';

explain select * from payments where status = 'failed';

select 30000 * log(2, 30000::numeric) * 2 * 0.0025 as sort_comparisons_cost;

explain select * from payments order by amount;
```

```text
 relpages | reltuples
----------+-----------
 195      | 30000
(1 row)

 seq_scan_formula
------------------
 570
(1 row)

Seq Scan on payments  (cost=0.00..570.00 rows=3000 width=21)
  Filter: (status = 'failed'::text)

 sort_comparisons_cost
--------------------------
 2230.9012320405909000000
(1 row)

Sort  (cost=2725.90..2800.90 rows=30000 width=21)
  Sort Key: amount
  ->  Seq Scan on payments  (cost=0.00..495.00 rows=30000 width=21)
```

195 * 1.0 + 30000 * (0.01 + 0.0025) = 570, va `EXPLAIN` aynan `570.00` ni beradi: reja `pg_class` ning ikki soni va uch konstantadan chiqqan. Shartsiz `select *` ning cost'i 495 (195 + 300): ayirma 75 = 30000 * 0.0025 shart narxi.

Sort: kirish (Seq Scan) 495, taqqoslashlar 2230.90 (30000 * log2(30000) * 0.005). Yig'indisi 495 + 2230.90 = 2725.90: bu `Sort` ning startup cost'i. Total 2800.90 yana `cpu_operator_cost * 30000` = 75 ni qo'shadi.

Endi indeks. Daraxt balandligini `pageinspect` ning `bt_metap` dan olamiz (37-darsda ko'rgan metapage) va B-tree startup formulasini tekshiramiz.

```pg run
create extension pageinspect;

create table payments (
  id int primary key,
  user_id int not null,
  status text not null,
  amount numeric(10,2) not null,
  paid_at date not null
);
insert into payments
select g, g % 3000 + 1, case when g % 10 = 0 then 'failed' else 'ok' end, (g % 700) + 0.25, date '2025-01-01' + (g % 365)
from generate_series(1, 30000) g;
vacuum analyze payments;

select level as tree_height from bt_metap('payments_pkey');

select ceil(log(2, 30000::numeric)) * 0.0025 + (1 + 1) * 50 * 0.0025 as descent_cost;

explain select * from payments where id = 100;
```

```text
 tree_height
-------------
 1
(1 row)

 descent_cost
--------------
 0.2875
(1 row)

Index Scan using payments_pkey on payments  (cost=0.29..8.30 rows=1 width=21)
  Index Cond: (id = 100)
```

`level` = 1: indeksda ildiz va barg sathi (balandlik 1). Formula: `ceil(log2(30000))` = 15 ta taqqoslash * 0.0025 = 0.0375, plyus `(1 + 1) * 50 * 0.0025` = 0.25. Yig'indi 0.2875 va `EXPLAIN` startup cost'i `0.29`. Qolgan `8.30 - 0.29` ikki tasodifiy sahifa (indeks bargi va heap sahifasi, 2 * 4.0) hamda qator uchun kichik CPU narxi.

Endi eng muhimi: cost parametri rejani qanday o'zgartiradi. `user_id < 1500` jadvalning yarmiga yaqin (14990 qator), indeks tartibi jismoniy tartibga mos emas (korrelyatsiya 0.1).

```pg run
create table payments (
  id int primary key,
  user_id int not null,
  status text not null,
  amount numeric(10,2) not null,
  paid_at date not null
);
insert into payments
select g, g % 3000 + 1, case when g % 10 = 0 then 'failed' else 'ok' end, (g % 700) + 0.25, date '2025-01-01' + (g % 365)
from generate_series(1, 30000) g;
create index payments_user_idx on payments (user_id);
vacuum analyze payments;

select attname, correlation from pg_stats
where tablename = 'payments' and attname in ('id', 'user_id')
order by attname;

explain select * from payments where user_id < 1500;

set enable_seqscan = off;
explain select * from payments where user_id < 1500;
reset enable_seqscan;

set random_page_cost = 2;
explain select * from payments where user_id < 1500;

set random_page_cost = 1.1;
explain select * from payments where user_id < 1500;

reset random_page_cost;
set enable_seqscan = off;
set enable_bitmapscan = off;
set enable_indexscan = off;
explain select * from payments;
```

```text
 attname | correlation
---------+-------------
 id      | 1
 user_id | 0.10013006
(2 rows)

Seq Scan on payments  (cost=0.00..570.00 rows=14990 width=21)
  Filter: (user_id < 1500)

Bitmap Heap Scan on payments  (cost=188.46..570.84 rows=14990 width=21)
  Recheck Cond: (user_id < 1500)
  ->  Bitmap Index Scan on payments_user_idx  (cost=0.00..184.71 rows=14990 width=0)
        Index Cond: (user_id < 1500)

Bitmap Heap Scan on payments  (cost=152.46..534.84 rows=14990 width=21)
  Recheck Cond: (user_id < 1500)
  ->  Bitmap Index Scan on payments_user_idx  (cost=0.00..148.71 rows=14990 width=0)
        Index Cond: (user_id < 1500)

Index Scan using payments_user_idx on payments  (cost=0.29..495.75 rows=14990 width=21)
  Index Cond: (user_id < 1500)

Seq Scan on payments  (cost=0.00..495.00 rows=30000 width=21)
  Disabled: true
```

`user_id` korrelyatsiyasi 0.1: indeks tartibida o'qilgan qatorlar jadvalda tarqoq. Default parametrlarda `Seq Scan` 570.00. `enable_seqscan = off` bilan planner ikkinchi o'rindagi yo'lni ko'rsatadi: `Bitmap Heap Scan` 570.84, ya'ni seq scan'dan atigi 0.84 qimmat: yo'llar deyarli teng. `random_page_cost = 2` da bitmap 534.84 ga tushadi va u tanlanadi. 1.1 da `Index Scan` 495.75 bilan hammasini yutadi. Seq scan cost'i hamma holatda 570.00 qoldi: u `random_page_cost` ni ishlatmaydi. Bu ko'rinishning ma'nosi: qaror bir foizdan kam farqda qabul qilinadi, shuning uchun parametrning kichik o'zgarishi rejani o'zgartiradi. Oxirgi so'rov uchala skan turi o'chirilganda ham reja bor ekanini ko'rsatadi: indeks yo'qligida `Seq Scan` qoladi va `Disabled: true` bilan belgilanadi.

### Mashq: seq scan cost'ini qayta hisoblash

Starter `answer` view'sini beradi, lekin `formula_cost` noto'g'ri formula bilan hisoblangan. Uni `create or replace view` bilan to'g'rilang.

```pg run
create table payments (
  id int primary key,
  user_id int not null,
  status text not null,
  amount numeric(10,2) not null,
  paid_at date not null
);
insert into payments
select g, g % 3000 + 1, case when g % 10 = 0 then 'failed' else 'ok' end, (g % 700) + 0.25,
       date '2025-01-01' + (g % 365)
from generate_series(1, 30000) g;
vacuum analyze payments;

create function plan_total(q text) returns numeric
language plpgsql as $$
declare
  j json;
begin
  execute 'explain (format json) ' || q into j;
  return (j->0->'Plan'->>'Total Cost')::numeric;
end $$;

create view answer as
select
  plan_total('select * from payments where status = ''failed''') as plan_cost,
  (select relpages * current_setting('random_page_cost')::numeric
          + reltuples * current_setting('cpu_tuple_cost')::numeric
   from pg_class where relname = 'payments') as formula_cost;

select * from answer;
```

```pg test
select 'answer view bitta qator qaytaradi' as test,
       (select count(*) from answer) = 1 as ok;
select 'plan_cost 570 ga teng' as test,
       (select round(plan_cost, 2) from answer) = 570.00 as ok;
select 'formula_cost plan_cost ga teng' as test,
       (select round(formula_cost::numeric, 2) = round(plan_cost, 2) from answer) as ok;
select 'view seq_page_cost dan foydalanadi' as test,
       pg_get_viewdef('answer'::regclass) like '%seq_page_cost%' as ok;
select 'view cpu_operator_cost dan foydalanadi' as test,
       pg_get_viewdef('answer'::regclass) like '%cpu_operator_cost%' as ok;
select 'view random_page_cost dan foydalanmaydi' as test,
       pg_get_viewdef('answer'::regclass) not like '%random_page_cost%' as ok;
```

## Qachon qo'llamaslik kerak

- `enable_seqscan = off` (yoki boshqa `enable_*`) ni global yoki doimiy sozlama qilmang. U rejani buzadigan, boshqa so'rovlarga ham ta'sir qiladigan qo'pol vosita. Planner'ning noto'g'ri tanlovi odatda statistikadagi xatodan yoki noto'g'ri cost parametridan keladi: sababni toping (51-dars: baho va haqiqat farqi). `enable_*` ni faqat sessiyada, muqobil rejani ko'rish va solishtirish uchun ishlating.
- Cost parametrlarini "SSD uchun 1.1" qoidasi bilan ko'r-ko'rona o'zgartirmang. Hujjat `random_page_cost` ni uskuna tezligi emas, keshga tushish ehtimoli sifatida ta'riflaydi. Katta jadvallar keshga sig'masa va faol ishchi to'plam kattaligidan oshsa, 1.1 planner'ni haddan ortiq indeksga yo'naltiradi va haqiqiy `EXPLAIN ANALYZE` buni ko'rsatadi. O'zgartirishdan oldin real yuklamada ikki variantni `EXPLAIN (ANALYZE, BUFFERS)` bilan solishtiring.
- Cost'ni vaqtga aylantirmang. Parametrlarni "so'rov 2 baravar tez ishlashi uchun" tanlash ma'nosiz: ular faqat muqobil yo'llarning nisbiy tartibini belgilaydi.
- CPU parametrlarini (`cpu_tuple_cost` va boshqalar) odatda o'zgartirmang: ularning disk parametrlariga nisbati modelning ichki muvozanati. Bazaning hammasi keshda bo'lsa, hujjat disk parametrlarini CPU ga nisbatan pasaytirishni tavsiya qiladi, lekin buni o'lchovsiz qilmang.
- Noto'g'ri `rows` bahosini cost parametri bilan tuzatmang. Cost formulalari qatorlar soniga ko'paytiriladi: baho 20 baravar xato bo'lsa, `random_page_cost` ni sozlash faqat bitta so'rovni tuzatadi va boshqasini buzadi. Avval statistika (53-55 darslar).

## Production'da

- Jadval darajasida planner bilan bog'liq muammo bo'lsa, tartib: (1) `EXPLAIN (ANALYZE, BUFFERS)`, (2) baho va haqiqat farqi, (3) `pg_stats` va oxirgi `ANALYZE`, (4) faqat shundan keyin cost parametrlari.
- Muqobil reja narxini ko'rish uchun tranzaksiyada `SET LOCAL enable_seqscan = off` va `EXPLAIN`: seq scan va indeks yo'li cost'lari qanchalik yaqin ekanini ko'rasiz. Farq 1-5% bo'lsa, tanlov noaniq va reja o'zgaruvchan bo'lishi mumkin.
- `random_page_cost` va `effective_cache_size` ni bazaning real xarakteriga moslab, kerak bo'lsa tablespace yoki rol/baza darajasida (`ALTER DATABASE ... SET`) o'zgartiring. Bunday o'zgartirishdan keyin yuqori kritik so'rovlarning rejasini qayta tekshiring: `pg_stat_statements` dagi vaqt o'zgarishi (64-dars).
- `EXPLAIN (SETTINGS)` rejada default'dan farqli planner sozlamalarini ko'rsatadi: sessiyada unutilgan `enable_*` ni topishning eng arzon yo'li.
- `relpages` va `reltuples` eskirgan bo'lsa, seq scan narxi ham eskiradi: katta jadval o'sgandan keyin `ANALYZE` (yoki autovacuum) o'tmagan bo'lsa, reja noto'g'ri bo'ladi (53-dars).

## Xulosa

- Cost besh konstantadan yig'iladi: `seq_page_cost` 1.0, `random_page_cost` 4.0, `cpu_tuple_cost` 0.01, `cpu_index_tuple_cost` 0.005, `cpu_operator_cost` 0.0025; `effective_cache_size` indeks narxiga ta'sir qiladi.
- Seq scan cost'i `relpages * seq_page_cost + reltuples * (cpu_tuple_cost + shart narxi)`: uni `pg_class` dan qo'lda qayta hisoblash mumkin. Sort `N log2 N * 2 * cpu_operator_cost`, B-tree startup cost'i daraxt balandligidan chiqadi.
- `random_page_cost` = 4.0 uskuna tezligini emas, indeks o'qishlarining ko'pi keshda deb olinishini aks ettiradi; uni pasaytirish indeks va bitmap yo'llarini arzon qiladi, seq scan narxini o'zgartirmaydi.
- Yo'llar yaqin cost'da bo'lganda tanlov parametrga sezgir: laboratoriyada bitta so'rov `random_page_cost` 4.0, 2.0, 1.1 da Seq Scan, Bitmap Heap Scan, Index Scan bo'ldi.
- `enable_*` yo'lni taqiqlamaydi, jarimalaydi (`Disabled: true`): muqobil rejani ko'rish uchun, doimiy tuzatish uchun emas.
- Keyingi dars: formulalardagi `reltuples` va selectivity qayerdan keladi: `pg_statistic`, MCV, histogram, `n_distinct`.
