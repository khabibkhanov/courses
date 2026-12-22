---
n: 54
slug: selectivity
title: "Selectivity baholash va baholash xatolari"
summary: "Selectivity: shart qatorlarning qancha ulushini o'tkazishi (0 dan 1 gacha); rows = selectivity * qatorlar soni. Operatorga bog'langan funksiya (pg_operator.oprrest, join uchun oprjoin) MCV, histogram va n_distinct dan ulushni hisoblaydi. Tenglik, diapazon, AND (mustaqillik farazi), OR va join (1/max(n_distinct)) formulalari qo'lda qayta hisoblanadi, keyin xato manbalari: bog'liq ustunlar, ifodalar uchun default selectivity, eskirgan statistika va xatoning join'da ko'payishi."
duration: 55
sources:
  - id: pg-row-estimation
    note: "Row Estimation Examples: tenglik uchun MCV chastotasi, MCV'da bo'lmagan qiymat uchun (1 - MCV yig'indisi - null_frac) / (n_distinct - MCV soni), histogram bo'yicha diapazon, shartlarni ko'paytirish va join selectivity misollari; formulalar shu bo'limdagi ketma-ketlikka mos qo'lda qayta hisoblangan"
  - id: pg-planner-stats
    note: "Statistika manbasi sifatida: pg_stats ustunlari, ANALYZE va 'Statistics Used by the Planner' bo'limi; selectivity bu statistikadan olinadi"
  - id: selinger
    note: "Selectivity factor tushunchasi va shartlar mustaqil deb ko'paytirilishi relatsion optimizatorlarning klassik g'oyasi; bu darsdagi aniq formulalar PostgreSQL hujjati, selfuncs.h va laboratoriya bilan tekshirilgan, maqola bo'yicha emas"
quiz:
  - q: "orders jadvalida 20000 qator, status = 'open' uchun MCV chastotasi 0.35. Planner nechta qator kutadi?"
    options:
      - "7000: selectivity 0.35, rows = 0.35 * 20000"
      - "35: chastota foizga aylantirib olinadi"
      - "20000 / n_distinct: o'rtacha ulush olinadi"
      - "6667: tenglik uchun default 1/3 olinadi"
    answer: 0
    explain: "MCV'dagi qiymat uchun selectivity chastotaning o'zi: 0.35, demak rows = 0.35 * 20000 = 7000. n_distinct'ga bo'lish faqat MCV'da bo'lmagan qiymatlar uchun ishlatiladi. Laboratoriyada 'open' uchun rows=7000 chiqdi va haqiqiy son ham 7000."
  - q: "status = 'x' qiymati MCV ro'yxatida yo'q. null_frac = 0.2, MCV chastotalari yig'indisi 0.72, n_distinct = 228, MCV'da 100 ta qiymat. Selectivity qanday hisoblanadi?"
    options:
      - "(1 - 0.2) * 0.72 / (228 - 100)"
      - "(1 - 0.72) / (228 - 100)"
      - "(1 - 0.2 - 0.72) / (228 - 100)"
      - "(1 - 0.2 - 0.72) / 228"
    answer: 2
    explain: "MCV'da bo'lmagan qiymat uchun qolgan ulush (NULL va MCV chiqarib tashlangan: 1 - 0.2 - 0.72 = 0.08) qolgan noyob qiymatlar soniga (228 - 100 = 128) teng bo'linadi. null_frac ni unutish yoki hamma noyob qiymatlarga bo'lish noto'g'ri baho beradi."
  - q: "stock jadvalida region va warehouse ustunlari doim teng (region = warehouse). Har biri 10 xil qiymat, 20000 qator. WHERE region = 3 AND warehouse = 3 uchun planner nechta qator kutadi va haqiqatda nechta?"
    options:
      - "2000 kutadi, haqiqatda 200: planner ikkinchi shartni e'tiborsiz qoldirdi"
      - "200 kutadi, haqiqatda 2000: shartlar mustaqil deb ko'paytirildi"
      - "2000 kutadi, haqiqatda 2000: planner ustunlar tengligini statistikadan biladi"
      - "4000 kutadi, haqiqatda 2000: ikki shartning selectivity'lari qo'shib olindi"
    answer: 1
    explain: "AND uchun planner selectivity'larni ko'paytiradi: 0.1 * 0.1 = 0.01, ya'ni 200 qator. Ustunlar bog'liq bo'lgani uchun ikkinchi shart birinchisini hech qanday toraytirmaydi va haqiqiy son 2000. Bu mustaqillik farazining klassik xatosi; yechim extended statistics (55-dars)."
  - q: "Quyidagi shart uchun planner nega 20000 qatorning uchdan birini (6667) kutdi: WHERE abs(amount - 500) < 10, haqiqatda 380 qator?"
    options:
      - "abs funksiyasi indeks talab qiladi, indekssiz uchdan bir olinadi"
      - "amount ustunida statistika yo'q, chunki unga ANALYZE yetib bormagan"
      - "Planner funksiyani tanlamada bajarib ko'rib, 1/3 natija olgan"
      - "Ifoda statistikasi yo'q, '<' uchun default 1/3 ishlatiladi"
    answer: 3
    explain: "Ustun statistikasi ifodaning qiymatlarini tasvirlamaydi: abs(amount - 500) uchun MCV ham, histogram ham yo'q. Shuning uchun oprrest funksiyasi qattiq kodlangan default'ga qaytadi: tengsizlik uchun 1/3 (20000 / 3 = 6667). Yechim: ifodaga indeks yoki extended statistics (ifoda statistikasi), 55-dars."
  - q: "orders (20000 qator, customer_id uchun n_distinct = 1000) va customers (1000 qator, id noyob) join qilinadi: o.customer_id = c.id. Planner join'dan nechta qator kutadi?"
    options:
      - "1000: kichik jadvaldagi qatorlar soni"
      - "20 million: 20000 * 1000 (dekart)"
      - "20000: 20000 * 1000 / max(1000, 1000)"
      - "1: 20000 * 1000 / (20000 * 1000)"
    answer: 2
    explain: "Join selectivity tenglik uchun 1 / max(n_distinct1, n_distinct2) = 1/1000. Qatorlar soni: 20000 * 1000 * 0.001 = 20000. Har buyurtmaga aynan bitta mijoz mos keladi, demak natija buyurtmalar soniga teng, bu foreign key bog'lanishiga mos."
  - q: "Reja eski bo'lmasa ham, pastki tugunda baho 100 marta xato bo'lsa, yuqoridagi join tugunlari uchun nima kutiladi?"
    options:
      - "Xato yuqoriga o'zgarmasdan o'tadi va 100 marta bo'lib qolaveradi"
      - "Xato yuqoriga uzatiladi va keyingi join'larda ko'pincha yanada kattalashadi"
      - "Xato kamayadi, chunki har bir join qatorlarning bir qismini filtrlaydi"
      - "Planner bajarish vaqtida haqiqiy sonni ko'rib, yuqorini o'zi tuzatadi"
    answer: 1
    explain: "Join bahosi kirish qatorlar sonlariga ko'paytma sifatida bog'liq, shuning uchun pastdagi 100 baravar xato yuqoriga uzatiladi, bir necha xato ko'payishi mumkin. Shu sababli birinchi navbatda eng pastdagi xato tugunni topish kerak (51-dars)."
  - q: "EXPLAIN ANALYZE da tugun rows=1 (kutilgan) va actual rows=50000 ko'rsatdi. Birinchi tekshirish nima bo'lishi kerak?"
    options:
      - "Bog'liq ustunlar, ifoda yoki eskirgan statistika bor-yo'qligini"
      - "work_mem yetarlimi: uni oshirib, qator bahosi tuzalishini kutish"
      - "random_page_cost'ni kamaytirib, baho to'g'rilanishini ko'rish"
      - "Jadvalni VACUUM FULL qilib, bloat bahoni buzayotganini bilish"
    answer: 0
    explain: "Baho xatosi cost parametrlari yoki xotira sozlamasi bilan emas, statistika va selectivity bilan bog'liq. Sabablar: bog'liq ustunlar (AND), ifoda (default selectivity), eskirgan ANALYZE yoki MCV'ga sig'magan qiymat. Parametrlarni tuzatish xato bahoni yashiradi, ildizni emas."
task:
  title: "Selectivity formulasini to'g'rilash"
  prompt: |
    Boshlang'ich kod `tickets` jadvalini yaratadi (20000 qator, `status` ustunida NULL, mashhur qiymatlar va uzun dum) va `answer` view'sini beradi: u `status = 't921'` uchun qatorlar sonini `pg_stats` dagi MCV ma'lumotidan qo'lda hisoblashi kerak. Hozirgi formula `null_frac` ni hisobga olmaydi, shuning uchun u planner bahosidan ancha katta qiymat beradi.

    Vazifa: `answer` view'ini qayta yarating (`create or replace view`), `estimate` ustuni planner formulasi bilan mos kelsin: `(1 - null_frac - MCV chastotalari yig'indisi) / (n_distinct - MCV soni) * reltuples`. Natija `explain` dagi `rows` bilan (yaxlitlanganda) bir xil bo'lishi kerak.
  lang: sql
  starter: |
    create table tickets (id int primary key, status text);
    insert into tickets
    select g,
      case when g % 100 < 20 then null
           when g % 100 < 55 then 'open'
           when g % 100 < 75 then 'pending'
           when g % 100 < 85 then 'closed'
           else 't' || ((g * 31) % 1500) end
    from generate_series(1, 20000) g;
    analyze tickets;

    create function estimate_rows(q text) returns numeric
    language plpgsql as $$
    declare
      j json;
    begin
      execute 'explain (format json) ' || q into j;
      return (j->0->'Plan'->>'Plan Rows')::numeric;
    end $$;

    create view answer as
    select (1 - (select sum(f) from unnest(most_common_freqs) f))
           / (n_distinct - array_length(most_common_vals::text::text[], 1))
           * (select reltuples from pg_class where relname = 'tickets') as estimate
    from pg_stats
    where tablename = 'tickets' and attname = 'status';

    select estimate, estimate_rows('select * from tickets where status = ''t921''') as plan_rows
    from answer;
  solution: |
    create table tickets (id int primary key, status text);
    insert into tickets
    select g,
      case when g % 100 < 20 then null
           when g % 100 < 55 then 'open'
           when g % 100 < 75 then 'pending'
           when g % 100 < 85 then 'closed'
           else 't' || ((g * 31) % 1500) end
    from generate_series(1, 20000) g;
    analyze tickets;

    create function estimate_rows(q text) returns numeric
    language plpgsql as $$
    declare
      j json;
    begin
      execute 'explain (format json) ' || q into j;
      return (j->0->'Plan'->>'Plan Rows')::numeric;
    end $$;

    create or replace view answer as
    select (1 - null_frac - (select sum(f) from unnest(most_common_freqs) f))
           / (n_distinct - array_length(most_common_vals::text::text[], 1))
           * (select reltuples from pg_class where relname = 'tickets') as estimate
    from pg_stats
    where tablename = 'tickets' and attname = 'status';

    select estimate, estimate_rows('select * from tickets where status = ''t921''') as plan_rows
    from answer;
  solutionNotes: |
    - `t921` MCV ro'yxatida yo'q, shuning uchun planner selectivity'ni qolgan ulushdan hisoblaydi. Qolgan ulush 1 dan NULL qatorlar ulushini (`null_frac` = 0.2) ham, MCV chastotalari yig'indisini ham ayirib topiladi.
    - `null_frac` ni unutsak qolgan ulush 0.28 ga yaqin chiqadi (haqiqatda 0.08), natijada baho 44 ga yaqin, planner esa 13 qator kutadi.
    - Maxraj: hamma noyob qiymatlar soni (`n_distinct` = 228) minus MCV'dagi qiymatlar soni (100) = 128 ta qolgan qiymat. Ularning har biriga qolgan ulush teng bo'linadi.
    - Bu tekislash (uniformity) farazi: haqiqatda `t921` da 13 qator va qolgan qiymatlarning chastotalari bir-biriga yaqin. Chastotalari keskin farq qiladigan dumda baho noto'g'ri bo'ladi.
  checklist:
    - "answer view'i create or replace bilan qayta yaratilgan"
    - "formulada null_frac ayiriladi"
    - "estimate planner rows bilan yaxlitlanganda teng"
    - "view pg_stats dan o'qiydi, son qattiq yozilmagan"
---

## Muammo

Reja `rows=200` dedi, haqiqatda 2000 qator chiqdi. Statistika yangi, `ANALYZE` hozir o'tgan, MCV va histogram joyida. Nega baho baribir 10 baravar xato?

Oldingi dars statistika qanday yig'ilishini ko'rsatdi: `null_frac`, `n_distinct`, MCV va histogram. Lekin statistika o'z-o'zidan qatorlar sonini bermaydi. Planner har shart uchun ulush hisoblaydi: "qatorlarning qancha qismi bu shartdan o'tadi". Bu ulush selectivity deyiladi va u bilan ishlaydigan formulalar bir nechta oddiy qoidadan iborat. Qoidalarni bilsangiz, har `rows=` ni qo'lda qayta hisoblash va xato qayerdan kelganini topish mumkin.

## Asosiy g'oya

### Selectivity va rows

Selectivity shartdan o'tadigan qatorlar ulushi, 0 dan 1 gacha. Skan tugunining `rows` qiymati: `reltuples` (joriy hajmga moslangan) * hamma shartlarning birlashgan selectivity'si. Selectivity 1 hamma qator o'tadi, 0.001 mingdan bittasi.

Selectivity ni hisoblaydigan kod operatorga bog'langan. Har operatorning `pg_operator` katalogida ikki funksiya nomi bor: `oprrest` (bitta jadval ustidagi shart uchun) va `oprjoin` (join sharti uchun). Masalan `=` uchun `eqsel` va `eqjoinsel`, `<` uchun `scalarltsel`. Shuning uchun yangi tip yoki operator yaratilganda uning selectivity funksiyasini ham ko'rsatish kerak, aks holda planner default'ga qaytadi.

### Tenglik: MCV yoki qolgan ulush

`status = 'open'` uchun avval MCV ro'yxati tekshiriladi. Qiymat ro'yxatda bo'lsa selectivity uning chastotasi, ya'ni `most_common_freqs` dagi son. Ro'yxatda bo'lmasa, planner qolgan ulushni qolgan noyob qiymatlarga teng bo'ladi:

`(1 - null_frac - MCV chastotalari yig'indisi) / (n_distinct - MCV soni)`

Bu qiymatlar bir tekis (uniform) taqsimlangan degan faraz: dumdagi hamma qiymat bir xil kam uchraydi deb olinadi. Faraz buzilsa baho xato bo'ladi.

### Diapazon: histogram

`id < 5000` uchun histogram ishlatiladi. Chegaralar shartdan pastda nechta to'liq guruh qolganini beradi, chegara ichida esa planner qiymatni chiziqli interpolyatsiya qiladi: guruh ichida qiymatlar tekis yoyilgan deb hisoblanadi. Selectivity = (to'liq guruhlar + kasr) / guruhlar soni. Ustunda MCV ham bo'lsa, histogram faqat MCV'dan tashqari qiymatlarni tasvirlaydi va natija ikkala qismning yig'indisi bo'ladi.

### IN va tengsizlik

`status IN ('open', 'closed')` uchun planner har qiymatni MCV bo'yicha alohida baholaydi va qo'shadi: 0.35 + 0.10 = 0.45, ya'ni 9000 qator (laboratoriyada ko'ramiz). `status <> 'open'` tenglikning to'ldiruvchisi: `1 - 0.35 - null_frac` = 0.45, natija ham 9000. NULL qatorlar `<>` shartidan ham o'tmaydi, shuning uchun `null_frac` bu yerda ham ayiriladi.

### Shartlar tartibi va NULL

Selectivity hisobida NULL alohida ulush: `status = 'open'` NULL qatorlarni hech qachon o'tkazmaydi, shuning uchun tenglik formulasi `null_frac` ni ayiradi. `status IS NULL` uchun selectivity to'g'ridan-to'g'ri `null_frac`. Bu ikki holat oddiy, lekin `n_distinct` va MCV faqat NULL bo'lmagan qiymatlarni sanaydi: shu sababli qo'lda hisoblashda `null_frac` ni unutish eng ko'p uchraydigan xato (mashqda ham shu).

### Bir nechta shart: AND va OR

Planner shartlarni bir-biriga bog'liq emas deb oladi (mustaqillik farazi). `A AND B` uchun selectivity'lar ko'paytiriladi: `s1 * s2`. `A OR B` uchun `s1 + s2 - s1 * s2`. Faraz hamma joyda soddalik uchun kiritilgan: ustunlar orasidagi bog'liqlikni saqlash uchun alohida statistika kerak, u extended statistics (55-dars).

## Chuqurroq: join va default'lar

Bu bo'limda ikki ish: join selectivity qanday hisoblanishi va statistika umuman qo'llanmaydigan hollarda planner nimaga tayanishi. Ikkalasini ham laboratoriyada qo'lda tekshiramiz.

### Join selectivity

`o.customer_id = c.id` uchun `eqjoinsel` ikki ustunning `n_distinct` qiymatlariga qaraydi. Eng sodda holat (MCV hisobga olinmaganda): selectivity `1 / max(nd1, nd2)` (NULL ulushlari ham ko'paytiriladi). Natija qatorlar: `rows1 * rows2 * selectivity`. 20000 buyurtma va 1000 mijoz uchun: 20000 * 1000 / 1000 = 20000. Har buyurtma bitta mijozga mos kelgani uchun natija mantiqiy. Boshqa jadvalga filtr qo'shilsa, kirish qatorlar kamayadi va natija ham proporsional kamayadi: filtrlangan 20 mijoz uchun 20000 * 20 / 1000 = 400.

### Statistika yo'q bo'lganda: default'lar

Ba'zi shartlar uchun statistika umuman qo'llanmaydi. Masalan `abs(amount - 500) < 10`: ifoda qiymatlari uchun MCV ham histogram ham yo'q. Bunda `selfuncs.h` dagi qattiq kodlangan default'lar ishlaydi: tenglik uchun 0.005 (`DEFAULT_EQ_SEL`), bir tomonli tengsizlik uchun 1/3 (`DEFAULT_INEQ_SEL`), ikki tomonli diapazon uchun 0.005 (`DEFAULT_RANGE_INEQ_SEL`), `LIKE` va regex uchun 0.005 (`DEFAULT_MATCH_SEL`). Noyob qiymatlar soni statistikasiz 200 deb olinadi (`DEFAULT_NUM_DISTINCT`). Bu raqamlar qoida emas, shunchaki oxirgi chora; 1/3 va 0.005 haqiqiy taqsimotdan ancha farq qilishi mumkin.

### Xato qayerdan keladi

- **Bog'liq ustunlar.** `AND` selectivity'larni ko'paytiradi, haqiqatda esa ikkinchi shart birinchini toraytirmasligi mumkin (`city` va `zip`). Natija kam baholanadi.
- **Ifodalar.** Funksiya yoki arifmetika ustun statistikasidan foydalana olmaydi, default'ga tushadi.
- **MCV'ga sig'magan qiymatlar.** Dumdagi qiymatlar bir tekis deb olinadi.
- **Eskirgan statistika.** Qatorlar soni fizik hajm bo'yicha moslanadi, taqsimot yo'q (53-dars).
- **Xatoning ko'payishi.** Join bahosi kirish qatorlarining ko'paytmasi, shuning uchun pastki tugundagi xato yuqoriga uzatiladi va ko'pincha kattalashadi.

Xato qanday ko'rinishda bo'lishi ham muhim. Kam baholash (`rows=200`, haqiqatda 2000) odatda xavfliroq: planner "kam qator" deb nested loop va indeks skanini tanlaydi, haqiqatda esa har tashqi qator uchun ichki tomon ko'p marta bajariladi (57-dars). Ko'p baholash ko'pincha kattaroq xotira va hash join tomonga og'diradi. Ikkala yo'nalish ham zarar, lekin qaysi biri qimmatroq ekani rejaga bog'liq.

Hamma farq ham xato emas: `LIMIT` ostidagi tugun to'liq natijani o'qimaydi va `merge join` bir tomondan oxirigacha o'qimasligi mumkin; ularni xato deb o'ylamang (51-dars).

## Misol: selectivity ni qo'lda hisoblaymiz

`tickets` jadvali: 20000 qator, `status` ning 20% i NULL, 35% `open`, 20% `pending`, 10% `closed`, qolgan 15% uzun dum (yuzlab kam uchraydigan qiymat). 20000 qator tanlama hajmidan kam, shuning uchun statistika to'liq aniq.

```pg run
create table tickets (id int primary key, status text);
insert into tickets
select g,
  case when g % 100 < 20 then null
       when g % 100 < 55 then 'open'
       when g % 100 < 75 then 'pending'
       when g % 100 < 85 then 'closed'
       else 't' || ((g * 31) % 1500) end
from generate_series(1, 20000) g;
analyze tickets;

select null_frac, n_distinct, array_length(most_common_vals::text::text[], 1) as n_mcv,
       (select sum(f) from unnest(most_common_freqs) f) as mcv_sum
from pg_stats where tablename = 'tickets' and attname = 'status';

explain select * from tickets where status = 'open';
select count(*) as real_open from tickets where status = 'open';

explain select * from tickets where status = 't921';
select count(*) as real_t921 from tickets where status = 't921';

select (1 - null_frac - (select sum(f) from unnest(most_common_freqs) f))
       / (n_distinct - array_length(most_common_vals::text::text[], 1)) * 20000 as by_hand
from pg_stats where tablename = 'tickets' and attname = 'status';

explain select * from tickets where status is null;
explain select * from tickets where status in ('open', 'closed');
explain select * from tickets where status <> 'open';
```

```text
 null_frac | n_distinct | n_mcv | mcv_sum
-----------+------------+-------+------------
 0.2       | 228        | 100   | 0.71679956
(1 row)

Seq Scan on tickets  (cost=0.00..354.00 rows=7000 width=10)
  Filter: (status = 'open'::text)

 real_open
-----------
 7000
(1 row)

Seq Scan on tickets  (cost=0.00..354.00 rows=13 width=10)
  Filter: (status = 't921'::text)

 real_t921
-----------
 13
(1 row)

 by_hand
--------------------
 13.000068720430136
(1 row)

Seq Scan on tickets  (cost=0.00..304.00 rows=4000 width=10)
  Filter: (status IS NULL)

Seq Scan on tickets  (cost=0.00..354.00 rows=9000 width=10)
  Filter: (status = ANY ('{open,closed}'::text[]))

Seq Scan on tickets  (cost=0.00..354.00 rows=9000 width=10)
  Filter: (status <> 'open'::text)
```

`open` MCV'da: selectivity 0.35, `rows=7000`, haqiqiy son ham 7000. `t921` MCV'da yo'q: 100 ta o'rinning uchtasini `open`, `pending` va `closed` egallagan, qolgan 97 tasiga dumdagi qiymatlardan faqat bir qismi sig'gan. Qo'lda formula: 1 - 0.2 - mcv_sum ni 128 ga (228 - 100) bo'lib, 20000 ga ko'paytiramiz: `by_hand` ustunida ko'ringan son, `EXPLAIN` esa yaxlitlab `rows=13` beradi. Haqiqatda 13 qator: dum qiymatlari bir-biriga yaqin chastotali bo'lgani uchun faraz bu yerda yaxshi ishlaydi. `status is null` uchun `rows=4000`: bu to'g'ridan-to'g'ri `null_frac` (0.2 * 20000). `IN ('open', 'closed')` va `<> 'open'` ikkalasi ham `rows=9000`: 0.35 + 0.10 va 1 - 0.35 - 0.2 bir xil 0.45 beradi.

Endi histogram. `id` ustunida MCV yo'q, 100 guruh va `id < 5000` shartining interpolyatsiyasi:

```pg run
create table tickets (id int primary key, status text);
insert into tickets
select g, case when g % 2 = 0 then 'open' else 'closed' end
from generate_series(1, 20000) g;
analyze tickets;

with b as (
  select histogram_bounds::text::int[] h
  from pg_stats where tablename = 'tickets' and attname = 'id'
), s as (
  select h, (select max(i) from generate_subscripts(h, 1) i where h[i] <= 5000) idx from b
)
select idx as bucket_start, h[idx] as lo, h[idx + 1] as hi,
       round((idx - 1 + (5000 - h[idx])::numeric / (h[idx + 1] - h[idx]))
             / (array_length(h, 1) - 1) * 20000, 1) as by_hand
from s;

explain select * from tickets where id < 5000;
select count(*) as real_rows from tickets where id < 5000;
```

```text
 bucket_start | lo   | hi   | by_hand
--------------+------+------+---------
 26           | 5000 | 5200 | 5000.0
(1 row)

Index Scan using tickets_pkey on tickets  (cost=0.29..174.77 rows=4999 width=10)
  Index Cond: (id < 5000)

 real_rows
-----------
 4999
(1 row)
```

Qo'lda formula: 5000 chegarasi qaysi guruhga tushishini topamiz, undan oldingi to'liq guruhlarni sanaymiz, guruh ichidagi kasrni qo'shamiz va guruhlar soniga bo'lib 20000 ga ko'paytiramiz. Chegara aynan 26-guruhning boshiga tushdi: 25 ta to'liq guruh, kasr nol, 25 / 100 * 20000 = 5000. `EXPLAIN` 4999 beradi va bu haqiqiy son (id 1 dan 4999 gacha): farq bitta qator, histogram uchun bu juda yaxshi natija.

Endi AND, OR va ifoda. `stock` jadvalida `region` va `warehouse` ustunlari har qatorda teng, ya'ni mutlaqo bog'liq:

```pg run
create table stock (
  id int primary key,
  region int not null,
  warehouse int not null,
  amount int not null
);
insert into stock
select g, g % 10, g % 10, (g * 37) % 1000
from generate_series(1, 20000) g;
analyze stock;

explain select * from stock where region = 3;
explain select * from stock where region = 3 and warehouse = 3;
select count(*) as real_rows from stock where region = 3 and warehouse = 3;
explain select * from stock where region = 3 or warehouse = 3;
explain select * from stock where abs(amount - 500) < 10;
select count(*) as real_rows from stock where abs(amount - 500) < 10;
explain select * from stock where amount between 495 and 505;
```

```text
Seq Scan on stock  (cost=0.00..359.00 rows=2000 width=16)
  Filter: (region = 3)

Seq Scan on stock  (cost=0.00..409.00 rows=200 width=16)
  Filter: ((region = 3) AND (warehouse = 3))

 real_rows
-----------
 2000
(1 row)

Seq Scan on stock  (cost=0.00..409.00 rows=3800 width=16)
  Filter: ((region = 3) OR (warehouse = 3))

Seq Scan on stock  (cost=0.00..459.00 rows=6667 width=16)
  Filter: (abs((amount - 500)) < 10)

 real_rows
-----------
 380
(1 row)

Seq Scan on stock  (cost=0.00..409.00 rows=220 width=16)
  Filter: ((amount >= 495) AND (amount <= 505))
```

Birinchi shart `rows=2000` (0.1 * 20000), to'g'ri. Ikkala shart `AND` bilan: 0.1 * 0.1 * 20000 = 200, haqiqatda 2000: ustunlar bir xil, ikkinchi shart hech narsani toraytirmaydi. `OR` uchun planner 0.1 + 0.1 - 0.01 = 0.19 (3800 qator) beradi, haqiqatda 2000. `abs(amount - 500) < 10` uchun baho 6667 (20000 / 3, `DEFAULT_INEQ_SEL`), haqiqatda 380: ifoda ichida statistika yo'q. O'sha mazmundagi diapazon `between 495 and 505` esa to'g'ridan-to'g'ri ustun ustida va histogram ishlatadi: `rows=220`, bu haqiqiy son. Bu xatolarning ikkalasi ham extended statistics yordamida tuzatiladi (55-dars).

Oxirgi tajriba: join.

```pg run
create table customers (id int primary key, city text not null);
insert into customers select g, 'c' || (g % 50) from generate_series(1, 1000) g;
create table orders (id int primary key, customer_id int not null, total int not null);
insert into orders select g, (g * 13) % 1000 + 1, g % 500 from generate_series(1, 20000) g;
analyze customers;
analyze orders;

select tablename, attname, n_distinct from pg_stats
where (tablename, attname) in (('orders', 'customer_id'), ('customers', 'id'))
order by tablename;

explain select * from orders o join customers c on c.id = o.customer_id;
select 20000 * 1000 * (1.0 / greatest(1000, 1000)) as by_hand;

explain select * from orders o join customers c on c.id = o.customer_id where c.city = 'c7';
select count(*) as real_rows from orders o join customers c on c.id = o.customer_id where c.city = 'c7';
```

```text
 tablename | attname     | n_distinct
-----------+-------------+------------
 customers | id          | -1
 orders    | customer_id | 1000
(2 rows)

Hash Join  (cost=27.50..389.22 rows=20000 width=19)
  Hash Cond: (o.customer_id = c.id)
  ->  Seq Scan on orders o  (cost=0.00..309.00 rows=20000 width=12)
  ->  Hash  (cost=15.00..15.00 rows=1000 width=7)
        ->  Seq Scan on customers c  (cost=0.00..15.00 rows=1000 width=7)

 by_hand
----------------------------
 20000.00000000000000000000
(1 row)

Hash Join  (cost=17.75..379.47 rows=400 width=19)
  Hash Cond: (o.customer_id = c.id)
  ->  Seq Scan on orders o  (cost=0.00..309.00 rows=20000 width=12)
  ->  Hash  (cost=17.50..17.50 rows=20 width=7)
        ->  Seq Scan on customers c  (cost=0.00..17.50 rows=20 width=7)
              Filter: (city = 'c7'::text)

 real_rows
-----------
 400
(1 row)
```

`customers.id` uchun `n_distinct = -1` (hamma qiymat noyob, 1000 ta), `orders.customer_id` uchun 1000: selectivity 1/1000, natija 20000. Mijozlarga `city = 'c7'` filtri qo'shilsa, mijoz tomoni 20 qatorga tushadi va natija 20000 * 20 / 1000 = 400: baho haqiqiy songa teng.

### Mashq: selectivity formulasini to'g'rilash

Starter `tickets` jadvalini yaratadi va `answer` view'ida `t921` uchun qo'lda formulani beradi. U `null_frac` ni hisobga olmaydi, shuning uchun baho 13 o'rniga 44 ga yaqin chiqadi. View'ni to'g'rilang.

```pg run
create table tickets (id int primary key, status text);
insert into tickets
select g,
  case when g % 100 < 20 then null
       when g % 100 < 55 then 'open'
       when g % 100 < 75 then 'pending'
       when g % 100 < 85 then 'closed'
       else 't' || ((g * 31) % 1500) end
from generate_series(1, 20000) g;
analyze tickets;

create function estimate_rows(q text) returns numeric
language plpgsql as $$
declare
  j json;
begin
  execute 'explain (format json) ' || q into j;
  return (j->0->'Plan'->>'Plan Rows')::numeric;
end $$;

create view answer as
select (1 - (select sum(f) from unnest(most_common_freqs) f))
       / (n_distinct - array_length(most_common_vals::text::text[], 1))
       * (select reltuples from pg_class where relname = 'tickets') as estimate
from pg_stats
where tablename = 'tickets' and attname = 'status';

select estimate, estimate_rows('select * from tickets where status = ''t921''') as plan_rows
from answer;
```

```pg test
select 'answer view mavjud' as test,
       exists (select 1 from pg_views where viewname = 'answer') as ok;
select 'answer null_frac dan foydalanadi' as test,
       coalesce((select pg_get_viewdef('answer'::regclass) ilike '%null_frac%'), false) as ok;
select 'estimate planner rows bilan teng' as test,
       coalesce((select round(estimate) = estimate_rows('select * from tickets where status = ''t921''') from answer), false) as ok;
select 'estimate 20 dan kichik' as test,
       coalesce((select estimate < 20 from answer), false) as ok;
select 'MCV qiymati open uchun reja 7000' as test,
       estimate_rows('select * from tickets where status = ''open''') = 7000 as ok;
```

## Qachon qo'llamaslik kerak

- Har `rows=` ni qo'lda qayta hisoblash shart emas. Formulalar xato topilgandan keyin sababni aniqlash uchun; hamma so'rovda `pg_stats` ni o'qib chiqish vaqt yo'qotish.
- Selectivity formulalarini aniq qoida deb olmang. Ular tanlama statistikasiga va tekislik hamda mustaqillik farazlariga tayanadi, planner ichki tuzatishlar (masalan, MCV va histogram birlashtirish, NULL, join MCV'lari) ham qiladi. Qo'lda hisob bashorat vositasi emas, tushunish vositasi.
- Xato topilganda darhol `enable_*` yoki cost parametrlarini o'zgartirmang. Bu xato bahoni yashiradi, uni tuzatmaydi (52-dars). Avval statistika, keyin extended statistics.
- Bitta shartga indeks qo'shish orqali bog'liq ustunlarning xatosini tuzatishga urinmang: indeks tanlangan bo'lsa ham selectivity statistikadan hisoblanadi.
- `rows=1` ni "aniq bitta qator" deb o'qimang: planner qator sonini kamida 1 ga yaxlitlaydi, shuning uchun juda tanlovchi shart ham, mos qator yo'q shart ham `rows=1` ko'rsatadi.

## Production'da

- Eng ko'p uchraydigan xato manbalari: AND bilan bog'liq ustunlar (`city` va `zip`, `status` va `type`), ifoda ustidagi shartlar (`lower(email)`, `date_trunc(...)`, `a + b`), dumdagi qiymatlar. Shularga e'tibor bilan qarang.
- `EXPLAIN (ANALYZE)` da `rows` va `actual rows` farqini eng pastki tugundan boshlab qidiring: pastdagi xato yuqoriga uzatiladi (51-dars). Farq 10 baravardan oshsa sabab izlang.
- Ifoda uchun ikki yo'l: shu ifodaga indeks yaratish (ANALYZE indeks ifodasi uchun ham statistika yig'adi, 51-darsdagi mashqdagidek) yoki extended statistics (55-dars).
- Mustaqil bo'lmagan ustunlar juftligini `pg_stats` da emas, so'rovlarda toping: AND dagi shartlar uchun `rows` farqi katta bo'lsa, ustunlarning o'zaro bog'liqligiga e'tibor bering.
- Parametrli (prepared) so'rovlarda planner qiymatni bilmaydi va umumiy rejada default yoki o'rtacha selectivity ishlatishi mumkin: bu 62-darsda.

## Xulosa

- Selectivity shartdan o'tadigan ulush; `rows` = selectivity * `reltuples`. Hisoblash funksiyasi operatorga bog'langan (`oprrest`, join uchun `oprjoin`).
- Tenglik: MCV'da bo'lsa chastota, bo'lmasa `(1 - null_frac - MCV yig'indisi) / (n_distinct - MCV soni)`. Diapazon: histogram va guruh ichida chiziqli interpolyatsiya.
- `AND` ko'paytiradi, `OR` `s1 + s2 - s1 * s2`: ikkalasi shartlar mustaqil degan farazga tayanadi, bog'liq ustunlarda xato beradi.
- Join: tenglik uchun asosiy holatda `1 / max(nd1, nd2)`, natija qatorlari `rows1 * rows2 * selectivity`.
- Ifodalar statistikasiz default'larga tushadi (tengsizlik 1/3, tenglik 0.005); pastki tugundagi xato join'larda yuqoriga uzatiladi va ko'payadi.
- Xato topilganda tartib: eng pastki xato tugun, uning sharti, `pg_stats`, ANALYZE vaqti, keyin target yoki extended statistics.
