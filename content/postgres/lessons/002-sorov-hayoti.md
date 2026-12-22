---
n: 2
slug: sorov-hayoti
title: "So'rovning hayoti: parse, analyze, rewrite, plan, execute"
summary: "So'rov backend ichida besh bosqichdan o'tadi: parser faqat grammatikani tekshiradi, analyzer katalogga qarab nomlar va turlarni aniqlaydi, rewriter view va qoidalarni ochadi, planner eng arzon yo'lni tanlaydi, executor rejani qator-baqator pull qilib bajaradi. Xato qaysi bosqichda chiqishi, view nega OID bilan saqlanishi, LIMIT executor'ni qanday to'xtatishi, bitta INSERT qoida orqali nega ikkita buyruqqa aylanishi laboratoriyada ko'rsatiladi."
duration: 55
sources:
  - id: pg-query-path
    note: "Internals bobi 'The Path of a Query' va keyingi bo'limlar: parser faqat sintaksis va katalogga qaramaydi, transformation jarayoni query tree quradi, rewriter query tree'ni query tree'ga aylantiradi (view shu orqali), planner path'lardan eng arzonini tanlab plan quradi, executor demand-pull konveyer"
  - id: src-optimizer
    note: "optimizer README: RelOptInfo, Path va Plan tushunchalari, eng arzon path'dan plan hosil bo'lishi, GEQO alohida; planner katalogdan keyingi bosqich ekani"
  - id: suzuki
    note: "Query processing haqidagi bob: parser, analyzer, rewriter, planner, executor bosqichlari. Bu darsdagi har bir fakt 19 hujjati, manba kodi (tcop/postgres.c, parser/README, executor/README) va laboratoriya natijasi bilan qayta tekshirilgan"
quiz:
  - q: "Laboratoriyada `select missing_col from orders` xato berdi: column \"missing_col\" does not exist. Bu xatoni nega raw parser emas, analyze bosqichi chiqaradi?"
    options:
      - "Raw parser ham ustunlarni katalogdan tekshiradi, lekin xatoni analyze nomi bilan chiqaradi"
      - "Raw parser faqat grammatikani tekshiradi, katalogga esa keyingi analyze bosqichi qaraydi"
      - "Ustunlar executor'da tekshiriladi, shuning uchun xato qatorlarni o'qish paytida chiqadi"
      - "Ustun borligini planner tekshiradi: u ustun nomlarini indekslar ro'yxatidan qidiradi"
    answer: 1
    explain: "Raw parser (scan.l, gram.y) faqat SQL grammatikasi bo'yicha daraxt quradi va hech qanday katalog qidirmaydi. Nomlarni jadval va ustunlarga bog'lash analyze bosqichining ishi. Xato EXPLAIN paytida ham chiqadi (EXPLAIN ijro etmaydi), demak u executor'da emas. Planner esa allaqachon aniqlangan query tree bilan ishlaydi."
  - q: "View yaratilgandan keyin asosiy jadval ALTER TABLE ... RENAME bilan qayta nomlandi. View ishlashda davom etdi va pg_get_viewdef yangi nomni ko'rsatdi. Bu nimani anglatadi?"
    options:
      - "Rewriter har so'rovda view matnini qayta parse qiladi va jadvalning yangi nomini topadi"
      - "View jadvalga bog'lanmagan: u matn makrosi, nom esa har chaqiruvda taxmin qilinadi"
      - "View rule'i pg_rewrite'da query tree bo'lib saqlanadi va jadvalga OID orqali bog'langan"
      - "PostgreSQL RENAME paytida shu jadvalga tayangan view matnlarini qayta yozib chiqadi"
    answer: 2
    explain: "View ON SELECT DO INSTEAD qoidasi (_RETURN) va uning query tree'si pg_rewrite'da analyze natijasi, ya'ni OID'lar bilan saqlanadi. Shuning uchun nom o'zgarsa, view ishlayveradi, pg_get_viewdef esa daraxtni joriy nomlar bilan qayta matnga aylantiradi. Matnni har so'rovda qayta parse qilish yoki RENAME paytida qayta yozish sodir bo'lmaydi."
  - q: "`explain (analyze) select * from orders limit 3` natijasida Seq Scan tuguni 'actual rows=3' ko'rsatdi, jadvalda esa 1000 qator bor. Nega?"
    options:
      - "Limit uchta qator olgach pastdagi Seq Scan tugunini boshqa chaqirmaydi, o'qish to'xtaydi"
      - "Planner LIMIT sababli statistikadagi qatorlar sonini kamaytirib, jadvalni 3 qatorli deb oladi"
      - "Seq Scan 1000 qatorning hammasini o'qiydi, lekin EXPLAIN faqat qaytarilgan uchtasini sanaydi"
      - "Rewriter LIMIT'ni WHERE shartiga aylantiradi va qolgan qatorlar filtrda tashlab yuboriladi"
    answer: 0
    explain: "Har tugun chaqirilganda keyingi qatorni qaytaradi (yoki tugaganini bildiradi). Limit uchinchi qatordan keyin tugaydi va bolasini chaqirmaydi. ORDER BY qo'shilsa Sort hamma qatorni o'qishga majbur (actual rows=1000), chunki birinchi qatorni qaytarishdan oldin hammasini saralashi kerak."
  - q: "`explain select 100 / (id - 500) from orders` muvaffaqiyatli ishladi, lekin shu so'rovning o'zi `division by zero` bilan yiqildi. Xato qaysi bosqichda chiqqan?"
    options:
      - "Parser bosqichida: `100 / (id - 500)` ifodasi grammatik jihatdan noto'g'ri deb topilgan"
      - "Analyze bosqichida: ifodadagi turlar mos kelmagan, EXPLAIN esa bu bosqichni o'tkazib yuboradi"
      - "Planner bosqichida: u ifodani jadvaldagi hamma qator uchun oldindan hisoblab chiqadi"
      - "Executor'da: EXPLAIN ijro etmaydi, bo'lish id = 500 qatorga yetganda bajariladi"
    answer: 3
    explain: "Ifoda grammatik va tur jihatidan to'g'ri, planner uni qator qiymatlarisiz hisoblay olmaydi (id o'zgaruvchi), shuning uchun reja tuziladi. Bo'lish faqat executor id = 500 qatorni qayta ishlaganda bajariladi. EXPLAIN (ANALYZE'siz) rejani tuzadi va ijro etmaydi, shuning uchun u xatosiz o'tadi."
  - q: "orders jadvaliga `ON INSERT ... DO INSTEAD INSERT INTO order_audit ...` qoidasi qo'yildi. `insert into orders values (...)` bajarilgach order_audit'da qator bor, orders esa bo'sh. Nega?"
    options:
      - "Qoida triggerdan oldin ishlaydi, shuning uchun orders'ga yozishni trigger bekor qilgan"
      - "DO INSTEAD asl INSERT'ni qoida amali bilan almashtiradi: rewriter asl buyruqni olib tashlaydi"
      - "Planner INSERT'ni order_audit'ga yo'naltirgan, chunki bu jadval kichikroq va unga yozish arzon"
      - "Qoidalar view'lar uchun mo'ljallangan: oddiy jadvalda INSTEAD natijasi noaniq bo'ladi"
    answer: 1
    explain: "Rewriter qoidani query tree darajasida qo'llaydi. INSTEAD asl buyruqni qoida amali bilan almashtiradi, ALSO esa asl buyruqni qoldirib yoniga yana bitta qo'shadi. EXPLAIN shu holatda ikkita Insert tuguni ko'rsatadi. Qoidalar jadvallarda ham ishlaydi, planner'ning tanlovi bu yerda hech narsa hal qilmaydi. Ikkalasi ham bajarilishi kerak bo'lsa, DO ALSO yoziladi."
  - q: "Tranzaksiya xato bilan abort holatida. `select 1` rad etiladi (current transaction is aborted), lekin `rollback` qabul qilinadi. Bu qaysi loyiha qarorining oqibati?"
    options:
      - "Raw parser ROLLBACK kabi buyruqlarni katalog va tranzaksiyasiz ham taniydi"
      - "ROLLBACK superuser huquqi bilan bajariladi, shuning uchun abort holati unga ta'sir qilmaydi"
      - "Planner abort holatidagi tranzaksiyada jadvalsiz buyruqlarnigina rejalashtira oladi xolos"
      - "Executor ROLLBACK'ni postmaster'ga topshiradi, u esa tranzaksiya holatidan tashqarida ishlaydi"
    answer: 0
    explain: "Hujjatga ko'ra raw parsing va semantik tahlil shuning uchun ajratilgan: katalog qidirishlari faqat tranzaksiya ichida bo'ladi, tranzaksiya boshqarish buyruqlarini esa raw parse bosqichining o'zi aniqlay oladi va ularni qo'shimcha tahlilsiz bajarish mumkin. Abort holatida shu buyruqlarning ba'zilari (ROLLBACK, COMMIT, ROLLBACK TO) ruxsat etiladi, oddiy so'rov esa analyze'ga yetmaydi."
task:
  title: "Status o'zgarishini audit qiluvchi qoida"
  prompt: |
    Boshlang'ich kod `orders` jadvalidagi har UPDATE uchun `order_audit` jadvaliga yozuv qo'shuvchi qoida (rule) yaratadi, lekin u noto'g'ri ishlaydi: `update` dan keyin `orders` dagi statuslar o'zgarmay qoladi, audit jadvalidagi `old_status` esa eski emas, yangi qiymat bilan to'lgan.

    Qoidani to'g'rilang, shunda:

    - `update orders set status = 'paid' where id <= 3` hamma uchta qatorni haqiqatan yangilasin (asl buyruq bajarilsin, qoida uning yoniga qo'shimcha amal qo'shsin);
    - `order_audit` da har yangilangan qator uchun bitta yozuv bo'lsin: `order_id`, `old_status` (UPDATE'dan oldingi qiymat), `new_status` (keyingi qiymat).

    Qoida nomi `orders_status_audit` bo'lib qolsin. Tekshiruv `pg_rewrite`, `orders` va `order_audit` jadvallarini tekshiradi.
  lang: sql
  starter: |
    create table orders (id int primary key, status text not null);
    insert into orders select g, 'new' from generate_series(1, 5) g;
    create table order_audit (order_id int, old_status text, new_status text);

    create rule orders_status_audit as on update to orders
      do instead insert into order_audit (order_id, old_status, new_status)
      values (new.id, new.status, new.status);

    update orders set status = 'paid' where id <= 3;

    select * from orders order by id;
    select * from order_audit order by order_id;
  solution: |
    create table orders (id int primary key, status text not null);
    insert into orders select g, 'new' from generate_series(1, 5) g;
    create table order_audit (order_id int, old_status text, new_status text);

    create rule orders_status_audit as on update to orders
      do also insert into order_audit (order_id, old_status, new_status)
      values (old.id, old.status, new.status);

    update orders set status = 'paid' where id <= 3;

    select * from orders order by id;
    select * from order_audit order by order_id;
  solutionNotes: |
    - `DO INSTEAD` asl `UPDATE` ni qoida amali bilan almashtiradi: rewriter asl buyruqni olib tashlaydi, shuning uchun `orders` o'zgarmaydi. `DO ALSO` asl buyruqni qoldiradi va yoniga qo'shimcha buyruq qo'shadi.
    - Qoida tanasida `OLD` o'zgartirishdan oldingi qatorni, `NEW` keyingi qatorni bildiradi. Starter'da ikkala ustun `new.status` dan olingan, shuning uchun `old_status` noto'g'ri.
    - Qoida buyruqni query tree darajasida qayta yozgani uchun `where id <= 3` uchta qator uchun bitta qo'shimcha `INSERT ... SELECT` ga aylanadi: audit'da har qator uchun bitta yozuv.
    - Real loyihada bunday audit uchun odatda trigger yozish soddaroq va xatosizroq. Qoida bu yerda rewriter ishini ko'rsatish uchun tanlangan.
  checklist:
    - "Qoida `DO ALSO`: `orders` dagi uchta qator 'paid' bo'ldi"
    - "`order_audit` da uchta yozuv bor"
    - "`old_status` hammasida 'new', `new_status` hammasida 'paid'"
    - "Qoida nomi `orders_status_audit`, hodisasi UPDATE, INSTEAD emas"
---

## Muammo

Bitta endpoint sekin: `GET /orders?status=paid` 400 ms. Siz `EXPLAIN` ni ochasiz va rejada hech qachon yozmagan jadvalingiz ko'rinadi: so'rovda `paid_orders` view bor edi, rejada esa `orders`. Boshqa holat: migratsiya skriptidagi `select * form orders` xatosi ilovaga `syntax error` bo'lib qaytadi, `select amount from orders` esa `column "amount" does not exist` bo'lib. Ikkalasi ham "SQL xato", lekin ularni turli joylar ushlaydi. Uchinchi holat: `EXPLAIN` bir soniyada javob beradi, so'rovning o'zi esa o'n daqiqa ishlab, oxirida `division by zero` bilan yiqiladi.

Bu uchala hodisa bitta savolga ketadi: `SELECT` yozuvi serverga kelgandan qatorlar mijozga qaytguncha qayerlardan o'tadi va har joyda nima bo'ladi? Shu yo'lni bilmasdan `EXPLAIN` ni, plan cache'ni (62-darsda), view va RLS ni, xato xabarlarini to'g'ri o'qib bo'lmaydi. Bu dars butun yo'lni bir marta ko'rsatadi, keyingi modullar har bosqichni alohida ochadi.

## Asosiy g'oya

Backend jarayoni (1-darsda: har ulanishga bitta) matn ko'rinishidagi so'rovni besh bosqichda qayta ishlaydi. Har bosqich o'z kirishini oladi va keyingisiga boshqa ko'rinishdagi daraxt beradi.

```mermaid
flowchart LR
    T["SQL matni"] --> P["Parser"]
    P -- "raw parse tree" --> A["Analyzer"]
    A -- "query tree" --> R["Rewriter"]
    R -- "query tree'lar" --> L["Planner"]
    L -- "plan tree" --> E["Executor"]
    E -- "qatorlar" --> C["Mijoz"]
    K[("katalog")] -.-> A
    K -.-> R
    K -.-> L
```

Punktir chiziqlar katalogga murojaatlarni bildiradi: parser katalogga umuman qaramaydi, qolgan uch bosqich qaraydi. Executor asosan jadval va indeks sahifalarini o'qiydi (saqlash qatlami, 2-modul).

### Parser: faqat grammatika

Parser (manba kodida `scan.l` va `gram.y`, ular flex va bison orqali C kodiga aylantiriladi) matnni tokenlarga bo'ladi va grammatika bo'yicha raw parse tree quradi. U `select * form orders` ni rad etadi, chunki `form` shu joyda grammatikaga to'g'ri kelmaydi. Lekin `orders` jadvali bormi, `status` ustuni bormi, `+` operatori qaysi turlarga ishlaydi: parser bularning birortasini bilmaydi. Hujjat buni aniq aytadi: raw parser tizim kataloglarida hech qanday qidiruv qilmaydi.

Nega bunday ajratilgan? Katalog qidirish faqat tranzaksiya ichida mumkin, server esa so'rov matnini olishi bilanoq tranzaksiya boshlashni xohlamaydi. Raw parse tranzaksiya boshqarish buyruqlarini (`BEGIN`, `ROLLBACK` va shunga o'xshash) aniqlashga yetadi, shuning uchun ularni qo'shimcha tahlilsiz bajarish mumkin. Oqibati: xato bilan abort bo'lgan tranzaksiyada `ROLLBACK` o'tadi, oddiy `SELECT` esa tahlil bosqichiga yetmay rad etiladi.

### Analyzer: nomlarni ma'noga aylantirish

Analyzer (hujjatda "transformation process", kodda `parser/analyze.c` va `parse_*.c` fayllari) raw parse tree'ni oladi va uni katalog bilan solishtiradi: `orders` qaysi jadval (`search_path` bo'yicha qidiriladi, natija OID), `status` qaysi ustun va qaysi turda, `id = 5` dagi `=` aynan qaysi operator, `count(*)` oddiy funksiyami yoki agregatmi. Natija query tree: parse tree'ga tuzilishi o'xshash, lekin har nom jadval, ustun, funksiya yoki operatorning OID'iga, har ifoda esa aniq turga bog'langan. `FuncCall` tuguni funksiyaning oddiy yoki agregat ekaniga qarab `FuncExpr` yoki `Aggref` ga aylanadi.

Shu yerdan "jadval topilmadi", "ustun topilmadi", "operator mavjud emas" kabi xatolar chiqadi: ular grammatik emas, katalogga bog'liq.

### Rewriter: query tree'dan query tree'ga

Rewriter qoidalarni (rule system) qo'llaydi: ularning matni va tuzilishi katalogda (`pg_rewrite`). Kirish ham, chiqish ham query tree, ya'ni bu makro kengaytirishga o'xshaydi. Eng keng tarqalgan qo'llanishi: view. View ichida bo'sh jadval va `ON SELECT DO INSTEAD` qoidasi (odatda `_RETURN` deb ataladi), shuning uchun view'ga murojaat asosiy jadvallarga murojaatga almashtiriladi. Boshqa misol: `DO ALSO` qoidasi bitta `INSERT` dan ikkita buyruq hosil qiladi. Rewriter chiqishi bitta emas, bir nechta query tree bo'lishi mumkin. Row-level security (96-darsda) ning qo'shimcha shartlari ham shu bosqichda qo'shiladi.

### Planner: eng arzon yo'lni tanlash

Planner bir xil natijani beradigan ko'p yo'llarni ko'rib chiqadi: har jadval uchun Seq Scan, mos indekslar bo'yicha Index Scan va Bitmap Scan, bir necha jadval bo'lsa join usullari va tartibi. U to'liq plan emas, kichraytirilgan `Path` daraxtlari bilan ishlaydi, har biriga cost baholaydi (52-darsda) va eng arzonini to'liq plan tree'ga aylantiradi. Faqat planner'da `where` shartlari va ifodalar daraxtning eng mos tuguniga biriktiriladi. Yo'llarni qidirish tartibi, join'lar soni ko'p bo'lganda GEQO ga o'tish (58-darsda) va statistika (53-dars) planner'ning mavzulari.

### Executor: demand-pull konveyer

Executor plan tree'ni rekursiv yuradi. Har tugun chaqirilganda keyingi qatorni qaytaradi yoki "qator tugadi" deb xabar beradi. Shuning uchun `Limit` ostidagi `Seq Scan` kerak bo'lgandagina qator o'qiydi, `Sort` esa birinchi qatorni qaytarishdan oldin pastdagi hamma qatorni so'rab olishi shart. `INSERT`, `UPDATE`, `DELETE` ham shu konveyerda: yuqorida `ModifyTable` tuguni turadi, u pastdan kelgan qatorlarni jadvalga yozadi, yangilaydi yoki o'chiradi. Executor tafsilotlari va Volcano modeli 63-darsda.

## Chuqurroq: bosqichlar kodda qayerda

Oddiy so'rov protokolida (`Query` xabari, 6-darsda) hamma shu bosqichlar `tcop/postgres.c` dagi `exec_simple_query()` ichida ketma-ket chaqiriladi: `pg_parse_query()` matnni raw parse tree'lar ro'yxatiga aylantiradi, har biri uchun `pg_analyze_and_rewrite_fixedparams()` (analyzer va rewriter), `pg_plan_queries()` (planner), so'ng portal yaratilib `PortalRun()` executor'ni ishga tushiradi. Muhim tafsilotlar:

- Matnda bir nechta buyruq (`;` bilan) bo'lsa, hammasi birga parse qilinadi, lekin analyze, plan va execute har buyruq uchun navbat bilan bajariladi. Shu sababli bitta qatordagi `create table t ...; select * from t` ishlaydi: ikkinchi buyruq birinchisi bajarilgandan keyin tahlil qilinadi.
- Utility buyruqlar (`CREATE TABLE`, `ALTER`, `VACUUM`, `BEGIN` va boshqalar) uchun planner chaqirilmaydi: `pg_plan_queries()` ularni reja tuzmasdan o'raydi va `ProcessUtility` bajaradi. Shu sababli `EXPLAIN create table ...` mumkin emas: `EXPLAIN` faqat reja tuziladigan buyruqlarni (`SELECT`, `INSERT`, `UPDATE`, `DELETE`, `MERGE` va ularni o'z ichiga olgan `CREATE TABLE AS` kabi buyruqlarni) qabul qiladi.
- Plan tree executor uchun faqat o'qiladi: o'zgaradigan holat alohida state tree'da turadi. Shu sababli reja keshlanishi va qayta ishlatilishi mumkin (62-darsda).
- Executor to'rt qismga bo'lingan: `ExecutorStart` (state tree qurish), `ExecutorRun` (qatorlarni olish), `ExecutorFinish` (trigger'lar kabi yakuniy ishlar) va `ExecutorEnd`. `EXPLAIN` ANALYZE'siz `ExecutorRun` ni chaqirmaydi.
- Kengaytirilgan protokolda (`Parse`, `Bind`, `Execute` xabarlari) bosqichlar ajratiladi: matn bir marta parse va analyze qilinadi, keyin esa shu natija turli parametrlar bilan qayta ishlatilishi mumkin. `PREPARE` shu g'oyaning SQL ko'rinishi (62-darsda).

Vaqt ko'rsatkichlari: `EXPLAIN ANALYZE` oxirida `Planning Time` va `Execution Time` ni alohida beradi, shuning uchun sekin so'rovda vaqt reja tuzishga ketayotgani yoki bajarilishgami, shu ikki raqamdan ko'rinadi.

## Misol: bosqichlarni laboratoriyada ushlash

Birinchi blok xatolar qaysi bosqichdan chiqishini ko'rsatadi. Beshta buyruqning har biri bitta bosqichni tekshiradi.

```pg run
create table orders (id int primary key, customer_id int, status text, total numeric);
insert into orders
select g, g % 100, case when g % 10 = 0 then 'paid' else 'new' end, g * 1.5
from generate_series(1, 1000) g;

select * form orders;

select missing_col from orders;

select * from no_such_table;

explain select 100 / (id - 500) from orders;

select 100 / (id - 500) from orders;

explain create table t (a int);
```

```text
ERROR: syntax error at or near "form"

ERROR: column "missing_col" does not exist

ERROR: relation "no_such_table" does not exist

Seq Scan on orders  (cost=0.00..22.15 rows=810 width=4)

ERROR: division by zero

ERROR: syntax error at or near "int"
```

Birinchi uchta xato rejadan oldin chiqadi. `form` uchun `syntax error`: parser grammatikadan chiqib ketgan joyni ko'rsatadi. `missing_col` va `no_such_table` sintaksis jihatdan to'g'ri, ularni analyzer katalogda topolmaydi. Keyingi ikki buyruq bir xil ifodani tekshiradi: `EXPLAIN` rejani tuzadi va ijro etmaydi, shuning uchun xatosiz o'tadi, so'rovning o'zi esa executor `id = 500` qatorga yetganda `division by zero` beradi. Oxirgi buyruqda utility buyruq (`CREATE TABLE`) `EXPLAIN` ichiga sig'maydi: grammatika uni rad etadi.

Endi parser tranzaksiya buyruqlarini katalogsiz taniydi degan fikrni tekshiramiz.

```pg run
begin;

select * from no_such_table;

select 1 as bu_qator_rad_etiladi;

rollback;

select 'rollback o''tdi' as natija;
```

```text
ERROR: relation "no_such_table" does not exist

ERROR: current transaction is aborted, commands ignored until end of transaction block

 natija
----------------
 rollback o'tdi
(1 row)
```

Xatodan keyin tranzaksiya abort holatida va `select 1` tahlilga yetmay rad etiladi, `rollback` esa o'tadi.

Keyingi blok rewriter ishini ko'rsatadi. View yaratamiz va uni so'raymiz.

```pg run
create table orders (id int primary key, customer_id int, status text, total numeric);
insert into orders
select g, g % 100, case when g % 10 = 0 then 'paid' else 'new' end, g * 1.5
from generate_series(1, 1000) g;

create view paid_orders as
select id, customer_id, total from orders where status = 'paid';

select rulename, ev_type, is_instead from pg_rewrite where ev_class = 'paid_orders'::regclass;

explain (costs off) select * from paid_orders where total > 1000;

alter table orders rename to orders_v2;

select count(*) as view_hali_ishlaydi from paid_orders;

select pg_get_viewdef('paid_orders'::regclass) as view_matni;
```

```text
 rulename | ev_type | is_instead
----------+---------+------------
 _RETURN  | 1       | t
(1 row)

Seq Scan on orders
  Filter: ((total > '1000'::numeric) AND (status = 'paid'::text))

 view_hali_ishlaydi
--------------------
 100
(1 row)

 view_matni
-------------------------------------------------------------------------------------------
  SELECT id,
    customer_id,
    total
   FROM orders_v2
  WHERE (status = 'paid'::text);
(1 row)
```

`pg_rewrite` da view uchun bitta qoida: `_RETURN`, hodisa turi `1` (SELECT), `is_instead` = `t`: view haqiqatan `ON SELECT DO INSTEAD` qoidasi. `EXPLAIN` rejasida `paid_orders` ko'rinmaydi: rewriter view'ni uning ta'rifi bilan almashtirgan, planner esa view shartini (`status = 'paid'`) so'rovning o'z sharti bilan birlashtirgan (bu subquery pull-up, 61-darsda). Jadvalni qayta nomlaganimizda view ishlayveradi, `pg_get_viewdef` esa yangi nomni ko'rsatadi. Sababi: analyzer nomni OID ga aylantirgan va qoidaning query tree'si shu holatda saqlangan, matn emas. `pg_get_viewdef` daraxtni joriy nomlar bilan qayta matnga aylantiradi.

Executor'ning demand-pull tabiati `EXPLAIN ANALYZE` da ko'rinadi. `costs off`, `timing off`, `summary off` va `buffers off` vaqt va hisoblardan tozalaydi, qolgani qator hisoblagichlari.

```pg run
create table orders (id int primary key, customer_id int, status text, total numeric);
insert into orders
select g, g % 100, case when g % 10 = 0 then 'paid' else 'new' end, g * 1.5
from generate_series(1, 1000) g;

explain (analyze, costs off, timing off, summary off, buffers off)
select * from orders limit 3;

explain (analyze, costs off, timing off, summary off, buffers off)
select * from orders where status = 'paid' limit 3;

explain (analyze, costs off, timing off, summary off, buffers off)
select * from orders order by total desc limit 3;
```

```text
Limit (actual rows=3.00 loops=1)
  ->  Seq Scan on orders (actual rows=3.00 loops=1)

Limit (actual rows=3.00 loops=1)
  ->  Seq Scan on orders (actual rows=3.00 loops=1)
        Filter: (status = 'paid'::text)
        Rows Removed by Filter: 27

Limit (actual rows=3.00 loops=1)
  ->  Sort (actual rows=3.00 loops=1)
        Sort Key: total DESC
        Sort Method: top-N heapsort  Memory: 25kB
        ->  Seq Scan on orders (actual rows=1000.00 loops=1)
```

Birinchi rejada `Limit` ham, `Seq Scan` ham `actual rows=3`: jadvalda 1000 qator bo'lsa ham, scan faqat uchtasini berdi. Ikkinchida shart bor: uchta `paid` qator topish uchun scan 30 qatorni o'qigan, `Rows Removed by Filter` 27 ni ko'rsatadi. Uchinchisida `Sort` birinchi qatorni qaytarishdan oldin hamma 1000 qatorni oladi (`actual rows=1000` scan tuguni ostida). Sort'ning `top-N heapsort` usuli `LIMIT` ni biladi va xotirada faqat uchta qatorni ushlab turadi, lekin kirishni to'liq o'qishdan qutulolmaydi. `rows=3.00` kasr bilan chiqadi, chunki hujjatga ko'ra `actual rows` har bajarilish (`loops`) uchun o'rtacha qiymat; bu yerda `loops=1`.

Oxirgi blok bitta buyruq rewriter'da nechta buyruqqa aylanishini ko'rsatadi.

```pg run
create table orders (id int primary key, customer_id int, status text, total numeric);
create table order_log (order_id int, note text default 'created');

create rule orders_log as on insert to orders
  do also insert into order_log (order_id) values (new.id);

explain (costs off) insert into orders values (1, 10, 'new', 99.5);

insert into orders values (1, 10, 'new', 99.5);

select (select count(*) from orders) as orders_rows,
       (select count(*) from order_log) as log_rows;
```

```text
Insert on orders
  ->  Result

Insert on order_log
  ->  Result

 orders_rows | log_rows
-------------+----------
 1           | 1
(1 row)
```

Bitta `INSERT` uchun reja ikki `Insert` tuguni: rewriter qoidani qo'llab, asl buyruqning yoniga ikkinchisini qo'shgan (`ALSO`). Natijada ikkala jadvalda bittadan qator bor. Agar qoidada `DO INSTEAD` bo'lsa, asl buyruq olib tashlanardi va `orders` bo'sh qolardi: mashqda aynan shu xato.

### Mashq: status o'zgarishini audit qiluvchi qoida

Starter'dagi qoida ikki joyda xato: u `DO INSTEAD` (asl `UPDATE` bekor bo'ladi) va `old_status` ga eski emas, yangi qiymat yozadi. `OLD` qatorning o'zgarishdan oldingi, `NEW` keyingi holati.

```pg run
create table orders (id int primary key, status text not null);
insert into orders select g, 'new' from generate_series(1, 5) g;
create table order_audit (order_id int, old_status text, new_status text);

create rule orders_status_audit as on update to orders
  do instead insert into order_audit (order_id, old_status, new_status)
  values (new.id, new.status, new.status);

update orders set status = 'paid' where id <= 3;

select * from orders order by id;
select * from order_audit order by order_id;
```

```pg test
select 'qoida UPDATE hodisasida' as test,
       exists (select 1 from pg_rewrite where ev_class = 'orders'::regclass and rulename = 'orders_status_audit' and ev_type = '2') as ok;
select 'qoida INSTEAD emas' as test,
       exists (select 1 from pg_rewrite where ev_class = 'orders'::regclass and rulename = 'orders_status_audit' and not is_instead) as ok;
select 'uchta qator yangilangan' as test,
       (select count(*) from orders where status = 'paid') = 3 as ok;
select 'auditda uchta yozuv' as test,
       (select count(*) from order_audit) = 3 as ok;
select 'old_status eski qiymat' as test,
       (select count(*) from order_audit where old_status = 'new' and new_status = 'paid') = 3 as ok;
```

## Qachon qo'llamaslik kerak

- Qoidalar (`CREATE RULE`) yangi ish uchun odatda noto'g'ri tanlov. Ular bitta qatorga emas, butun query tree'ga ta'sir qiladi: bitta `UPDATE` ning nechta qatorni o'zgartirishi, `WHERE` bilan o'zaro ta'siri va `RETURNING` bilan ishlashi aniq emas. Hujjat o'zi ham trigger'ni tushunish va to'g'ri yozish osonroq deydi. Qoida to'g'ri keladigan joy: view va avtomatik yangilanadigan view'larning o'zi, buni PostgreSQL o'zi qiladi. Qoidani siz ham yozishingiz kerak bo'lsa, avval trigger yoki `INSTEAD OF` trigger bilan solishtiring.
- Qoida bilan xatoni yashirmang: `DO INSTEAD NOTHING` yoki shartli `INSTEAD` qoida yozuvni jimgina tashlab yuboradi. Qiymatlarni tekshirish kerak bo'lsa, trigger yoki `CHECK` constraint xato qaytaradi.
- `EXPLAIN` natijasidan "so'rov tez" deb xulosa chiqarmang. U faqat reja va baho beradi, hech narsani bajarmaydi: ma'lumotga bog'liq xatolar (`division by zero`, `invalid input syntax` qatorni o'qiganda) va real vaqt uni ko'rsatmaydi. Bajarilishini ko'rish uchun `EXPLAIN ANALYZE` kerak, lekin u so'rovni haqiqatan bajaradi: `INSERT`, `UPDATE`, `DELETE` ni tranzaksiyaga o'rab, `ROLLBACK` bilan tugatmasangiz ma'lumotni o'zgartiradi.
- View nomga emas, OID ga bog'langani uchun jadvalni `DROP` qilib qayta yaratish bilan almashtirib bo'lmaydi: bog'liq view bor bo'lsa `DROP TABLE` xato beradi, `CASCADE` esa view'ni ham o'chiradi (qayta yaratilgan jadvalning OID'i boshqa). Migratsiyada jadvalni almashtirishdan oldin `pg_depend` yoki `pg_views` orqali unga bog'liq view'larni toping (4-darsda katalog).

## Production'da

- Qaysi bosqichda vaqt ketayotganini ko'rish uchun `EXPLAIN (ANALYZE)` dagi `Planning Time` va `Execution Time` ni solishtiring. Planning ulushi katta bo'lsa (juda ko'p jadval, ko'p partition), prepared statement va plan cache yordam beradi (62-darsda).
- `pg_stat_statements` (64-darsda) `total_plan_time` va `total_exec_time` ni alohida beradi, lekin planning vaqti faqat `pg_stat_statements.track_planning` yoqilgan bo'lsa yig'iladi. Hujjatga ko'ra bu parametr default'da `off` va ko'p ulanishli yuklamada sezilarli sekinlashtirishi mumkin.
- Xato xabarini bosqichga qarab o'qing: `syntax error` bo'lsa matn grammatikaga to'g'ri kelmaydi (ORM yoki migratsiya matni), `does not exist` bo'lsa nom katalogda topilmagan (schema, `search_path`, huquq, xato nom), ma'lumotga bog'liq xato (`division by zero`, `out of range`) esa executor'dan keladi va faqat ba'zi qatorlarda paydo bo'lishi mumkin.
- Server log'ida bosqich bo'yicha resurs sarfi uchun `log_parser_stats`, `log_planner_stats`, `log_executor_stats` (hammasi default'da o'chiq, hujjat ularni qo'pol profil vositasi deb ataydi). Doimiy emas, aniq muammoni tekshirishda va faqat bitta sessiyada yoqing.
- View, qoida va RLS ishlatilganda rejani `EXPLAIN` bilan tekshiring: so'rovda ko'rinmaydigan shartlar rewriter orqali kelishi mumkin.

## Xulosa

- So'rov besh bosqichdan o'tadi: parser (grammatika, katalogsiz), analyzer (nomlar va turlar, OID'lar), rewriter (view va qoidalar), planner (eng arzon path), executor (demand-pull).
- Xato turi bosqichni ko'rsatadi: `syntax error` parser'dan, `does not exist` analyzer'dan, `division by zero` kabi ma'lumotga bog'liq xato executor'dan.
- View va qoidalar analyze natijasi, ya'ni OID'lar bilan saqlanadi; rewriter ularni makro kabi ochadi, bitta buyruqdan bir nechta query tree chiqishi mumkin.
- `EXPLAIN` reja tuzadi va bajarmaydi, `EXPLAIN ANALYZE` bajaradi; `LIMIT` konveyerni erta to'xtatadi, `Sort` esa hamma kirishni o'qishi shart.
- Utility buyruqlar planner'dan o'tmaydi. Qoidalar o'rniga odatda trigger yoki constraint tanlanadi.
- Keyingi dars: backend va fon jarayonlari ishlatadigan xotira (shared memory, `shared_buffers`, `work_mem`).
