---
n: 17
slug: tranzaksiya
title: "Tranzaksiya: ACID, BEGIN/COMMIT, savepoint"
summary: "Tranzaksiya PostgreSQL ichida: ACID harflari qaysi mexanizmga tayanadi (pg_xact, MVCC, WAL), autocommit va ko'p buyruqli so'rov, xatodan keyingi aborted holat, DDL va sequence'ning tranzaksiyaga munosabati, COMMIT ham xato berishi mumkinligi. SAVEPOINT subtransaction sifatida: o'z xid'i, ROLLBACK TO va RELEASE qoidalari, PL/pgSQL EXCEPTION bloki va uning narxi. Hammasi bitta sessiyada xmin, pg_current_xact_id va pageinspect bilan isbotlanadi."
duration: 55
sources:
  - id: pg-transactions
    note: "'Transactions and Identifiers' va 'Subtransactions': BEGIN/COMMIT/ROLLBACK, bitta buyruqli tranzaksiyalar, xid birinchi yozuvda beriladi, SAVEPOINT va PL/pgSQL EXCEPTION subtransaction ochadi, ota xid bola xid'dan kichik, backend uchun 64 ta ochiq subxid keshlanadi"
  - id: pg-mvcc
    note: "Concurrency Control bobi: har buyruq o'z snapshot'ini ko'radi; sequence o'zgarishlari rollback qilinmaydi; Transaction Isolation bo'limida standart darajalar"
  - id: src-transam
    note: "transam README: xact.c uch qatlami, aborted holatda faqat ROLLBACK va ROLLBACK TO qabul qilinishi, ROLLBACK TO savepoint'ni yangi subtransaction sifatida qayta yaratishi, xid'larning lazy berilishi"
  - id: ddia
    note: "Kitobdagi tranzaksiyalar bobi: ACID atamasining turli tizimlarda turlicha ishlatilishi va 'consistency' ilovaning xususiyati ekani (kitob 2017 yilgi, bu darsdagi har bir PostgreSQL fakti 19 hujjati va manba kodi bilan tekshirilgan)"
quiz:
  - q: "To'lov servisida tranzaksiya ichida ikkinchi INSERT check constraint'ga tushib xato berdi. Kod xatoni try/catch bilan ushlab, uchinchi INSERT'ni davom ettirdi. Nima bo'ladi?"
    options:
      - "Uchinchi INSERT bajariladi, chunki xato faqat ikkinchi buyruqqa tegishli"
      - "Uchinchi INSERT ham xato beradi: current transaction is aborted, commands ignored until end of transaction block. Davom etish uchun ROLLBACK yoki ROLLBACK TO SAVEPOINT kerak"
      - "PostgreSQL xatoli buyruqni avtomatik qaytarib, tranzaksiyani ochiq qoldiradi"
      - "Uchinchi INSERT bajariladi, lekin COMMIT paytida butun tranzaksiya rad etiladi"
    answer: 1
    explain: "Xato tranzaksiyani aborted holatga tushiradi (transam README: TBLOCK_ABORT). Bu holatda ROLLBACK, COMMIT (u ROLLBACK sifatida ishlaydi) va ROLLBACK TO qabul qilinadi, qolgani rad etiladi. Avtomatik 'faqat xatoli buyruqni qaytarish' faqat psql'da ON_ERROR_ROLLBACK bilan bo'ladi: u har buyruq oldidan yashirin SAVEPOINT qo'yadi."
  - q: "Katta tranzaksiya millionlab qatorni o'zgartirgan, keyin ROLLBACK berildi. Nega ROLLBACK deyarli bir zumda tugaydi?"
    options:
      - "PostgreSQL har o'zgarishni oldindan WAL'dan teskari o'qib bekor qiladi, shuning uchun u tez"
      - "Rollback jadvaldagi hamma qatorni eski nusxasi bilan almashtiradi, lekin bu RAM'da bajariladi"
      - "ROLLBACK faqat tranzaksiyaning xid'ini pg_xact'da aborted deb belgilaydi; o'zgargan tuple'lar diskda qoladi va ko'rinmaydi, ularni keyin VACUUM tozalaydi"
      - "Tranzaksiya hamma o'zgarishni xotirada saqlagan edi, COMMIT'gacha diskka hech narsa yozilmagan"
    answer: 2
    explain: "PostgreSQL'da undo log yo'q: yangi tuple versiyalari to'g'ridan-to'g'ri heap'ga yoziladi. Atomicity'ni xid holati beradi: ko'rinish qoidalari aborted xid'ning tuple'larini o'tkazib yuboradi. Narxi: rollback tez, lekin chiqindi (dead tuple) qoladi va VACUUM'ga ish bo'ladi (29-darsda)."
  - q: "Quyidagi ketma-ketlikdan keyin qaysi qatorlar qoladi? BEGIN; INSERT 1; SAVEPOINT a; INSERT 2; SAVEPOINT b; INSERT 3; ROLLBACK TO a; INSERT 4; COMMIT;"
    options:
      - "1 va 4: ROLLBACK TO a ikkinchi va uchinchi qatorni bekor qiladi, b savepoint esa yo'qoladi"
      - "1, 2 va 4: faqat savepoint b dan keyingi qator bekor qilinadi"
      - "1 va 3 va 4: ROLLBACK TO faqat oxirgi savepoint'ga ishlaydi"
      - "Faqat 4: ROLLBACK TO butun tranzaksiyani bekor qiladi"
    answer: 0
    explain: "ROLLBACK TO a savepoint a dan keyingi hamma o'zgarishni (2 va 3) qaytaradi va a dan keyin ochilgan b ni yo'q qiladi; a o'zi yangi subtransaction sifatida qayta yaratiladi va tranzaksiya davom etadi. INSERT 4 shu qayta yaratilgan a ichida bajariladi."
  - q: "Ilova BEGIN; SELECT * FROM orders; ... ni bajarib, hali hech narsa yozmagan. Shu tranzaksiyada pg_current_xact_id_if_assigned() nima qaytaradi va nega?"
    options:
      - "Yangi xid, chunki har BEGIN xid oladi"
      - "Oxirgi commit bo'lgan tranzaksiyaning xid'i"
      - "0, chunki xid 0 dan boshlanadi va SELECT uni oshirmaydi"
      - "NULL: xid birinchi yozuvda (INSERT/UPDATE/DELETE) beriladi, faqat o'qiydigan tranzaksiya virtual xid bilan yashaydi"
    answer: 3
    explain: "Xid global hisoblagichdan lazy beriladi (xact.sgml va transam README). Faqat o'qiydigan tranzaksiya vxid (procNumber/localXID) bilan identifikatsiya qilinadi va xid sarflamaydi. Bu wraparound (27-dars) va pg_locks uchun muhim: o'qish tranzaksiyalari xid'ni yemaydi."
  - q: "Node.js'da ilova BEGIN, UPDATE va COMMIT'ni pool.query() bilan alohida-alohida yubordi. Muammo nima?"
    options:
      - "Hech narsa: pool bitta tranzaksiya ichida qoladi"
      - "Pool faqat COMMIT'ni ushlab turadi, BEGIN va UPDATE ishlayveradi"
      - "pool.query har safar boshqa ulanishdan foydalanishi mumkin, shuning uchun BEGIN bir backend'da, UPDATE boshqasida bajariladi va tranzaksiya yo'q. Bitta client'ni pool.connect() bilan olib, hamma buyruqni shu client'dan yuborish kerak"
      - "PostgreSQL tranzaksiyani avtomatik ulanishlar orasida bog'laydi"
    answer: 2
    explain: "Tranzaksiya backend jarayoniga bog'liq (1-dars): har ulanish alohida jarayon. Pool buyruqlarni turli ulanishlarga taqsimlasa, BEGIN bir backend'da ochiq qolib (idle in transaction), UPDATE boshqasida autocommit bilan bajariladi. To'g'ri yo'l: bitta client olib, BEGIN/COMMIT/ROLLBACK'ni shu client'dan yuborish va finally'da release qilish."
  - q: "Import skripti 1 000 000 qatorni PL/pgSQL siklida qayta ishlaydi, har qator uchun BEGIN ... EXCEPTION WHEN others THEN ... END bloki bor. Bu nimaga olib keladi?"
    options:
      - "Har blok subtransaction ochadi; yozuv bo'lsa har biri alohida xid sarflaydi, ochiq subxid'lar 64 tadan oshsa pg_subtrans'ga qo'shimcha murojaat kerak bo'ladi va xid hisoblagichi tez o'sadi"
      - "Hech narsaga: EXCEPTION bloki bepul"
      - "Faqat birinchi qator subtransaction oladi, qolganlari birgalikda"
      - "Blok tranzaksiyani COMMIT qilib yuboradi, shuning uchun xid sarflanmaydi"
    answer: 0
    explain: "PL/pgSQL'ning EXCEPTION bloki xuddi SAVEPOINT kabi subtransaction'dir (xact.sgml). Yozadigan har blok o'z xid'ini oladi, bu 1 000 000 xid sarfi degani (wraparound, 27-dars). Qo'shimcha: ochiq subxid'lar backend uchun 64 tagacha shared memory'da keshlanadi, undan keyin qimmat qidiruv boshlanadi (25-darsda). Qatorlar bo'yicha emas, partiyalar bo'yicha ishlash yaxshiroq."
  - q: "Ilova ikki buyruqni bitta Query xabarida yubordi: 'SAVEPOINT a; INSERT ...; ROLLBACK TO a'. Nima chiqadi?"
    options:
      - "Hammasi ishlaydi, chunki savepoint har joyda ruxsat etilgan"
      - "PostgreSQL BEGIN'ni o'zi qo'shib, hammasini oddiy tranzaksiyaga aylantiradi"
      - "Faqat INSERT bajariladi, savepoint'lar e'tiborsiz qoldiriladi"
      - "Xato: ko'p buyruqli Query xabari implicit transaction block ichida bajariladi va savepoint unda ruxsat etilmaydi. Avval BEGIN kerak"
    answer: 3
    explain: "Protokol hujjatiga ko'ra bir nechta buyruqdan iborat Query xabari, agar tashqarida aniq tranzaksiya bloki bo'lmasa, implicit transaction block ichida bajariladi va xabar oxirida avtomatik commit yoki rollback bo'ladi. Savepoint'lar bu blokda taqiqlangan, chunki ular 'birinchi xatoda hammasi qaytadi' xatti-harakati bilan to'qnashadi."
task:
  title: "Qator bo'yicha import: xato qatorlarni ajratish"
  prompt: |
    `staging` jadvalida 10 ta qator bor, ba'zilari `items` jadvalining `check (qty > 0)` yoki `primary key` cheklovini buzadi. Boshlang'ich kod faqat `qty > 0` qatorlarni ko'chiradi, takroriy `id` ni `distinct on` bilan yashiradi va xato qatorlar haqida hech narsa yozmaydi.

    Vazifa: PL/pgSQL `DO` bloki yozing. U `staging` qatorlarini `id, qty` tartibida bittadan `items` ga qo'shsin. Har qator o'z subtransaction'ida bo'lsin (`BEGIN ... EXCEPTION WHEN others THEN ... END`): xato bo'lsa qator `import_errors (id, reason)` ga `sqlerrm` bilan yozilsin va sikl davom etsin. Yaxshi qatorlar `items` da qolishi, xatolilari esa `import_errors` da bo'lishi kerak. Tekshiruv ikkala jadvalning mazmunini solishtiradi.
  lang: sql
  starter: |
    create table items (id int primary key, qty int not null check (qty > 0));
    create table import_errors (id int, reason text);
    create table staging (id int, qty int);
    insert into staging values (1, 10), (2, 5), (3, 0), (4, 7), (4, 9), (5, -2), (6, 3), (7, 8), (8, 1), (9, 4);

    insert into items
    select distinct on (id) id, qty from staging where qty > 0 order by id;

    select (select count(*) from items) as items, (select count(*) from import_errors) as errors;
  solution: |
    create table items (id int primary key, qty int not null check (qty > 0));
    create table import_errors (id int, reason text);
    create table staging (id int, qty int);
    insert into staging values (1, 10), (2, 5), (3, 0), (4, 7), (4, 9), (5, -2), (6, 3), (7, 8), (8, 1), (9, 4);

    do $$
    declare
      r record;
    begin
      for r in select id, qty from staging order by id, qty loop
        begin
          insert into items values (r.id, r.qty);
        exception when others then
          insert into import_errors values (r.id, sqlerrm);
        end;
      end loop;
    end
    $$;

    select (select count(*) from items) as items, (select count(*) from import_errors) as errors;
  solutionNotes: |
    - `BEGIN ... EXCEPTION ... END` ichidagi blok PL/pgSQL'da har safar subtransaction ochadi (SAVEPOINT bilan bir xil mexanizm). Xato bo'lsa faqat shu blokning o'zgarishlari qaytadi, tashqi tranzaksiya ishlashda davom etadi.
    - `staging` da `id = 4` ikki marta bor. Sikl `order by id, qty` bilan ketadi: birinchi (4, 7) kiradi, ikkinchisi (4, 9) `unique_violation` bilan `import_errors` ga tushadi. `qty` tartibi aniq javob olish uchun kerak.
    - `reason` ga `sqlerrm` yoziladi, shuning uchun xabarda constraint nomi ko'rinadi (`items_qty_check` yoki `items_pkey`). `where qty > 0` filtri bunday xabarlarni yozmaydi va starter shu sababli testdan o'tmaydi.
    - Real ishda bunday blok juda ko'p qatorda qimmat: yozuv bo'lgan har blok o'z xid'ini sarflaydi. Katta importni `COPY` bilan staging'ga yuklab, to'plam (set-based) SQL bilan ko'chirgan ma'qul, xatolarni esa partiyalar bo'yicha ajratish mumkin.
  checklist:
    - "DO blok staging'ni id va qty tartibida bittadan o'qiydi"
    - "Har qator uchun alohida BEGIN ... EXCEPTION ... END bloki ishlatilgan"
    - "Yaxshi qatorlar items'ga tushadi (7 ta), xatolilar import_errors'ga (3 ta)"
    - "import_errors.reason ga sqlerrm yozilgan, qo'lda matn emas"
---

## Muammo

To'lov servisi tranzaksiyada uchta buyruq bajaradi: hisobdan yechadi, hisobga qo'shadi va `ledger` ga yozuv qo'shadi. Ikkinchi buyruq check constraint'ga tushib xato beradi. Ilova xatoni `try/catch` bilan ushlab, "baribir ledger'ni yozib qo'yay" deb uchinchi buyruqni yuboradi va javob oladi: `current transaction is aborted, commands ignored until end of transaction block`. Boshqa jamoada boshqa hodisa: 10 000 qatorlik import skripti bitta noto'g'ri qatorda butunlay qaytib ketdi, hamma ish yo'qoldi. Uchinchisi: dasturchi `ROLLBACK` qilgan edi, lekin keyingi `nextval` raqamni oldingisidan keyingisini berdi va tartib raqamlarida teshik paydo bo'ldi.

Uchala holatning javobi tranzaksiya PostgreSQL ichida nima ekanida. "Hammasi yoki hech narsa" iborasi yetarli emas: xatodan keyin tranzaksiya qanday holatda qoladi, qaytarilgan o'zgarishlar diskdan yo'qoladimi, savepoint nima va nega u bepul emas, nimalar tranzaksiyaga umuman bo'ysunmaydi. Bu dars shu savollarga javob beradi va keyingi darslar (xid, snapshot, ko'rinish) uchun poydevor qo'yadi.

## Asosiy g'oya

### ACID harflari qaysi mexanizmga tayanadi

Tranzaksiya bir nechta buyruqni bitta mantiqiy amal sifatida bajarish usuli. ACID uning to'rt xususiyati, PostgreSQL'da har biri aniq mexanizm bilan ta'minlanadi:

| Harf | Ma'no | PostgreSQL'dagi mexanizm | Qaysi darsda |
|---|---|---|---|
| Atomicity | Hamma o'zgarish birga ko'rinadi yoki hech biri ko'rinmaydi | Tranzaksiya xid'ining holati `pg_xact` da: committed yoki aborted | 18, 20 |
| Consistency | Tranzaksiya bazani bir to'g'ri holatdan boshqasiga o'tkazadi | `CHECK`, `UNIQUE`, `FOREIGN KEY`, trigger'lar, deferrable constraint'lar | shu dars |
| Isolation | Parallel tranzaksiyalar bir-biriga xalaqit bermaydi | MVCC: snapshot va ko'rinish qoidalari | 19-24 |
| Durability | Commit bo'lgan o'zgarish crash'dan keyin ham qoladi | COMMIT yozuvi WAL'ga yoziladi va diskka flush qilinadi | 73, 77 |

Bir narsani ajratib olish kerak: PostgreSQL consistency'ni faqat siz e'lon qilgan qoidalar chegarasida ta'minlaydi. "Hisob manfiy bo'lmasligi kerak" qoidasini `CHECK` yoki trigger bilan yozmasangiz, baza uni bilmaydi. Kleppmann kitobida ham ta'kidlanadi: ACID atamasi turli tizimlarda turlicha ishlatiladi, "consistency" esa bazaning emas, ilovaning xususiyati.

### Chegaralar: autocommit, BEGIN va ko'p buyruqli so'rov

Aniq `BEGIN` bo'lmasa, har bir SQL buyruq o'zining bitta buyruqli tranzaksiyasida bajariladi va tugaganda avtomatik commit bo'ladi (autocommit). Shuning uchun ko'p qatorli `INSERT` ning uchinchi qatori xato bersa, birinchi ikki qator ham qolmaydi: buyruqning o'zi atomar.

`BEGIN` (yoki `START TRANSACTION`) tranzaksiya blokini ochadi, `COMMIT` (`END`) yopadi va saqlaydi, `ROLLBACK` (`ABORT`) yopadi va bekor qiladi. Ichma-ich `BEGIN` yo'q: tranzaksiya ichida yana `BEGIN` berilsa, faqat ogohlantirish chiqadi va hech narsa o'zgarmaydi. ORM'larning "ichki tranzaksiyasi" aslida savepoint.

Protokol darajasida yana bir nozik joy bor. Bitta Query xabarida nuqtali vergul bilan bir nechta buyruq yuborilsa (masalan `pg` drayveri parametrsiz so'rovda), ular implicit transaction block ichida bajariladi: hammasi bitta tranzaksiya, birinchi xatoda butun xabar qaytadi va bajarilish to'xtaydi. Savepoint bunday blokda taqiqlangan. Parametrli (extended protocol) so'rovda esa Parse xabarida bittadan ortiq buyruq bo'lishi mumkin emas, aks holda sintaksis xatosi chiqadi.

### Aborted holat

Tranzaksiya blokida buyruq xato bersa, tranzaksiya aborted holatga o'tadi. `transam` README'ga ko'ra bu holatda qabul qilinadigan yagona buyruqlar tranzaksiyani tugatuvchilar va `ROLLBACK TO`; qolgan hamma kirish e'tiborsiz qoladi. `COMMIT` ham bu holatda `ROLLBACK` sifatida bajariladi va buyruq tegi ham `ROLLBACK` bo'ladi. Sabab oddiy: xato bo'lgan joyda tranzaksiyaning ichki holati noaniq, shuning uchun server "davom etish yoki to'xtash" qarorini sizga qoldiradi va avtomatik taxmin qilmaydi.

### SAVEPOINT: tranzaksiya ichidagi tranzaksiya

`SAVEPOINT nom` tranzaksiya ichida nuqta belgilaydi. Qoidalar:

- `ROLLBACK TO nom` shu nuqtadan keyingi hamma o'zgarishni qaytaradi, nuqtadan keyin ochilgan savepoint'larni yo'qotadi, `nom` o'zi esa qoladi va tranzaksiya davom etadi. Ichkarida README bo'yicha bu butunlay yangi subtransaction ochadi.
- `RELEASE nom` nuqtani olib tashlaydi, o'zgarishlar esa ota tranzaksiyaning bir qismi bo'lib qoladi.
- `ROLLBACK TO` aborted holatdan chiqaradi: xato bo'lgan blokni savepoint'ga qaytarib, tranzaksiyani davom ettirish mumkin.

Savepoint subtransaction sifatida amalga oshiriladi. Subtransaction birinchi yozuvda o'z xid'ini oladi (o'qiydigan subtransaction xid olmaydi), bunda ota tranzaksiya ham xid oladi va ota xid doim bola xid'dan kichik bo'ladi. Ota-bola bog'lanishi `pg_subtrans` da saqlanadi (25-darsda). Subtransaction abort bo'lsa, uning xid'i `pg_xact` da darhol aborted deb belgilanadi, commit bo'lsa esa hamma ota tranzaksiya bilan birga commit bo'lgunicha kutadi. Shu mexanizm PL/pgSQL'ning `EXCEPTION` bloki uchun ham ishlaydi: blokka har kirish subtransaction ochadi. psql'ning `ON_ERROR_ROLLBACK` sozlamasi ham xuddi shunday, har buyruq oldidan yashirin `SAVEPOINT` qo'yadi.

## Chuqurroq: xid, vxid va rollback narxi

### Rollback nega tez, lekin bepul emas

Boshqa ko'p bazalarda o'zgarishlar joyida yoziladi va eski qiymat undo log'da saqlanadi, shuning uchun rollback undo'ni teskari o'qib qaytaradi va uzoq davom etishi mumkin. PostgreSQL'da undo log yo'q: har `UPDATE` yangi tuple versiyasini heap'ga yozadi, eskisini esa o'z joyida qoldiradi (MVCC, 19-20-darslar). Rollback faqat tranzaksiya xid'ini `pg_xact` da aborted deb belgilaydi, ko'rinish qoidalari esa aborted xid'ning tuple'larini o'tkazib yuboradi. Shuning uchun million qatorli rollback ham bir zumda tugaydi. Narxi: aborted tuple'lar diskda qoladi (dead tuple) va ularni keyin VACUUM tozalaydi (29-darsda). Ko'p rollback qiladigan tizim bloat ishlab chiqaradi.

### Xid lazy beriladi

Har tranzaksiya boshida virtual xid (vxid) oladi: backend raqami va shu backend'ga lokal hisoblagich, umumiy hisoblagich kerak emas. Haqiqiy xid, 32 bitli global hisoblagichdan, tranzaksiya birinchi marta bazaga yozganda beriladi. Shuning uchun faqat o'qiydigan tranzaksiya xid sarflamaydi. `pg_current_xact_id()` xid'ni yo'q bo'lsa beradi, `pg_current_xact_id_if_assigned()` esa yo'q bo'lsa `NULL` qaytaradi: faqat o'qishi mumkin bo'lgan tranzaksiyada xid sarflamaslik uchun ikkinchisini ishlating.

### Tranzaksiyaga bo'ysunmaydigan narsalar

- Sequence: `nextval` va `setval` natijasi rollback qilinmaydi, shuning uchun raqamlarda teshik paydo bo'ladi. Bu xato emas, parallel tranzaksiyalar bir-birini kutmasligi uchun qurilgan.
- Tashqi dunyo: HTTP chaqiruvi, email, boshqa bazaga yozuv. Ularni `ROLLBACK` qaytarmaydi. Bunda tranzaksiya ichida "outbox" jadvaliga yozib, commit'dan keyin alohida jarayon jo'natish naqshi ishlatiladi.
- Ba'zi buyruqlar tranzaksiya blokida umuman ishlamaydi: `VACUUM`, `CREATE INDEX CONCURRENTLY`.

DDL esa aksincha tranzaksiyaga bo'ysunadi: `CREATE TABLE` yoki `ALTER TABLE` ni rollback qilsa bo'ladi. Bu migratsiyalar uchun katta ustunlik.

### Vaqt va sozlamalar

`now()` va `transaction_timestamp()` tranzaksiya boshlangan vaqtni qaytaradi va tranzaksiya davomida o'zgarmaydi. `statement_timestamp()` joriy buyruq boshlangan, `clock_timestamp()` esa haqiqiy joriy vaqt. Tranzaksiya xususiyatlari `BEGIN ISOLATION LEVEL ...`, `READ ONLY`, `DEFERRABLE` bilan beriladi; default daraja `default_transaction_isolation = read committed` (21-darsda). Deferrable constraint'lar tekshiruvni buyruq oxiridan COMMIT paytiga suradi, shuning uchun COMMIT o'zi xato berishi mumkin.

## Misol: tranzaksiyaning chegaralari

Birinchi blok buyruq atomarligini va aborted holatni ko'rsatadi. Check constraint'li jadvalga avval bitta yaxshi qator qo'shamiz, keyin ko'p qatorli `INSERT` ni uchinchi qatori noto'g'ri holda yuboramiz. Keyin tranzaksiya ichida xatoga tushib, undan keyingi buyruqlar nima bo'lishini ko'ramiz.

```pg run
create table payments (
  id int primary key,
  amount int not null check (amount > 0)
);
insert into payments values (1, 100);

insert into payments values (2, 200), (3, 300), (4, -5);
select count(*) as after_failed_statement from payments;

begin;
insert into payments values (10, 50);
insert into payments values (11, 0);
insert into payments values (12, 70);
select count(*) as inside_aborted from payments;
commit;

select id, amount from payments order by id;
```

```text
ERROR: new row for relation "payments" violates check constraint "payments_amount_check"
DETAIL: Failing row contains (4, -5).

 after_failed_statement
------------------------
 1
(1 row)

ERROR: new row for relation "payments" violates check constraint "payments_amount_check"
DETAIL: Failing row contains (11, 0).

ERROR: current transaction is aborted, commands ignored until end of transaction block

ERROR: current transaction is aborted, commands ignored until end of transaction block

 id | amount
----+--------
 1  | 100
(1 row)
```

Ko'p qatorli `INSERT` bitta buyruq bo'lib bajarildi va to'rtinchi qator xato bergani uchun 2 va 3 raqamli qatorlar ham qolmadi: `after_failed_statement` hisoblagichi 1. Tranzaksiya ichida `id = 11` xato berdi, shundan keyin uchinchi `INSERT` va `SELECT` ikkalasi ham "current transaction is aborted" xatosini oldi. `COMMIT` esa jimgina `ROLLBACK` vazifasini bajardi: oxirgi so'rov `id = 10` ni ham ko'rsatmaydi, faqat boshidagi qator qolgan.

Ikkinchi blok DDL va sequence'ning tranzaksiyaga munosabatini, ichma-ich `BEGIN` ogohlantirishini, `VACUUM` taqiqini va vaqtni ko'rsatadi.

```pg run
begin;
create table staging_a (id int);
insert into staging_a values (1);
rollback;
select to_regclass('staging_a') as table_after_rollback;

create sequence ticket_seq;
begin;
select nextval('ticket_seq') as inside_tx;
rollback;
select nextval('ticket_seq') as after_rollback;

begin;
begin;
rollback;

begin;
vacuum;
rollback;

begin;
create temp table t0 as select now() as started;
select pg_sleep(0.05);
select now() = started as now_is_tx_start,
       statement_timestamp() > started as statement_is_later,
       clock_timestamp() > started as clock_moves
from t0;
commit;
```

```text
 table_after_rollback
----------------------
 NULL
(1 row)

 inside_tx
-----------
 1
(1 row)

 after_rollback
----------------
 2
(1 row)

WARNING: there is already a transaction in progress

ERROR: VACUUM cannot run inside a transaction block

 pg_sleep
----------

(1 row)

 now_is_tx_start | statement_is_later | clock_moves
-----------------+--------------------+-------------
 t               | t                  | t
(1 row)
```

`CREATE TABLE` rollback bilan yo'qoldi (`to_regclass` NULL qaytardi), ya'ni DDL tranzaksiyaga bo'ysunadi. Sequence esa bo'ysunmadi: rollback qilingan tranzaksiya 1 raqamini oldi va keyingi `nextval` 2 berdi. Ikkinchi `BEGIN` ogohlantirish berdi va hech narsani o'zgartirmadi, `VACUUM` esa tranzaksiya blokida xato berdi. Oxirgi so'rov `now()` tranzaksiya boshiga qotib turishini, `statement_timestamp()` va `clock_timestamp()` esa oldinga ketishini ko'rsatadi.

Uchinchi blok savepoint'larning ichki hayotini ochadi. `xmin` tuple'ni yaratgan tranzaksiyaning xid'i, shuning uchun subtransaction ichida yozilgan qatorda u subxid bo'lib chiqadi. Rollback qilingan subtransaction'dagi qator esa fizik ravishda sahifada qoladi: `pageinspect` bilan ko'ramiz.

```pg run
create extension pageinspect;
create table imports (id int, line text, check (line <> ''));

begin;
savepoint s1;
select pg_current_xact_id_if_assigned() is null as no_xid_yet;
insert into imports values (1, 'first');
select pg_current_xact_id() as top_xid,
       (select xmin from imports where id = 1) as row_xmin;
savepoint s2;
insert into imports values (2, 'second');
insert into imports values (3, '');
rollback to savepoint s2;
select id, line from imports order by id;
insert into imports values (4, 'fourth');
release savepoint s1;
commit;

select id, line, xmin from imports order by id;

select lp, t_xmin,
       (select raw_flags from heap_tuple_infomask_flags(t_infomask, t_infomask2)) as flags
from heap_page_items(get_raw_page('imports', 0))
order by lp;
```

```text
 no_xid_yet
------------
 t
(1 row)

 top_xid | row_xmin
---------+----------
 664     | 665
(1 row)

ERROR: new row for relation "imports" violates check constraint "imports_line_check"
DETAIL: Failing row contains (3, ).

 id | line
----+-------
 1  | first
(1 row)

 id | line   | xmin
----+--------+------
 1  | first  | 665
 4  | fourth | 667
(2 rows)

 lp | t_xmin | flags
----+--------+----------------------------------------------------------
 1  | 665    | {HEAP_HASVARWIDTH,HEAP_XMIN_COMMITTED,HEAP_XMAX_INVALID}
 2  | 666    | {HEAP_HASVARWIDTH,HEAP_XMIN_INVALID,HEAP_XMAX_INVALID}
 3  | 667    | {HEAP_HASVARWIDTH,HEAP_XMIN_COMMITTED,HEAP_XMAX_INVALID}
(3 rows)
```

`SAVEPOINT s1` dan keyin ham xid yo'q (`no_xid_yet`): savepoint o'zi xid sarflamaydi. Birinchi `INSERT` dan keyin `pg_current_xact_id()` ota xid'ni (664) qaytardi, qator esa subtransaction'ning xid'i (665) bilan yozildi. `s2` ichida `id = 2` yozildi, `id = 3` esa check constraint'ga tushdi va aborted holat paydo bo'ldi; `ROLLBACK TO s2` uni tuzatdi. Keyingi qator (`id = 4`) `s2` qayta yaratilgan subtransaction'da yozildi va yangi xid oldi: 667, chunki 666 rollback qilingan subtransaction'niki edi. Oxirgi so'rov fizik sahifani ko'rsatadi: `lp = 2` qator (xid 666) joyida turibdi, ammo `HEAP_XMIN_INVALID` hint bilan belgilangan va hech kimga ko'rinmaydi. Hint bit'lar 18-darsning mavzusi, ko'rinish qoidalari 20-darsniki. `id = 3` esa heap'ga umuman tushmadi: check constraint buyruq heap'ga yozishdan oldin tekshiriladi.

To'rtinchi blok consistency va COMMIT xato berishi mumkinligini ko'rsatadi. Tashqi kalit `deferrable initially deferred`: tekshiruv COMMIT paytiga suriladi.

```pg run
create table customers (id int primary key);
create table orders (
  id int primary key,
  customer_id int references customers (id) deferrable initially deferred
);

begin;
insert into orders values (1, 7);
insert into customers values (7);
commit;
select id, customer_id from orders;

begin;
insert into orders values (2, 99);
select 'xato hali ko''rinmayapti' as holat;
commit;
select count(*) as orders_left from orders;
```

```text
 id | customer_id
----+-------------
 1  | 7
(1 row)

 holat
-------------------------
 xato hali ko'rinmayapti
(1 row)

ERROR: insert or update on table "orders" violates foreign key constraint "orders_customer_id_fkey"
DETAIL: Key (customer_id)=(99) is not present in table "customers".

 orders_left
-------------
 1
(1 row)
```

Birinchi tranzaksiyada buyurtma mijozdan oldin yozildi, lekin tekshiruv COMMIT'ga qoldirilgani uchun muammo bo'lmadi. Ikkinchisida mijoz `99` hech qachon qo'shilmadi: `INSERT` va `SELECT` xatosiz o'tdi, xato esa aynan `COMMIT` da chiqdi va butun tranzaksiya qaytdi. Demak ilova `COMMIT` natijasini ham tekshirishi shart.

### Mashq: qator bo'yicha import

Starter `staging` dagi faqat `qty > 0` qatorlarni ko'chiradi, takroriy `id` ni `distinct on` bilan yashiradi va xato qatorlar haqida hech narsa yozmaydi. Vazifa: har qator uchun subtransaction ochadigan `DO` blok yozing, xatolarni `import_errors` ga `sqlerrm` bilan saqlang.

```pg run
create table items (id int primary key, qty int not null check (qty > 0));
create table import_errors (id int, reason text);
create table staging (id int, qty int);
insert into staging values (1, 10), (2, 5), (3, 0), (4, 7), (4, 9), (5, -2), (6, 3), (7, 8), (8, 1), (9, 4);

insert into items
select distinct on (id) id, qty from staging where qty > 0 order by id;

select (select count(*) from items) as items, (select count(*) from import_errors) as errors;
```

```pg test
select 'items da 7 ta yaxshi qator bor' as test,
       (select count(*) from items) = 7 as ok;
select 'import_errors da 3 ta xato qator bor' as test,
       (select count(*) from import_errors) = 3 as ok;
select 'xato id lari 3, 4 va 5' as test,
       (select array_agg(id order by id) from import_errors) = array[3, 4, 5] as ok;
select 'sabab sqlerrm dan olingan (constraint nomi bor)' as test,
       (select count(*) from import_errors where reason like '%items_qty_check%' or reason like '%items_pkey%') = 3 as ok;
select 'takroriy id=4 uchun birinchi qiymat (7) qolgan' as test,
       (select qty from items where id = 4) = 7 as ok;
```

## Qachon qo'llamaslik kerak

- **Uzun tranzaksiya.** Ochiq tranzaksiya eski tuple'larni VACUUM tozalashiga to'sqinlik qiladi va qulflarni ushlab turadi. HTTP so'rovlar yoki foydalanuvchi javobini tranzaksiya ichida kutmang (28-darsda).
- **Qator bo'yicha savepoint katta importda.** Har qator uchun subtransaction ko'p xid sarflaydi (wraparound xavfi, 27-dars) va 64 ta subxid chegarasidan keyin sekinlashtiradi (25-dars). Million qatorni `COPY` bilan staging'ga yuklab, to'plam SQL bilan ko'chiring, xatolarni partiyalar bo'yicha ajrating.
- **Xatodan keyin davom etish.** Aborted tranzaksiyada hech narsa yozib bo'lmaydi: yo to'liq `ROLLBACK`, yo oldindan qo'yilgan `ROLLBACK TO`. Qayta urinish (retry) har doim yangi tranzaksiyada boshlanadi.
- **Pool bilan tranzaksiya.** `pool.query` bilan `BEGIN` va `COMMIT` ni ajratib yubormang: tranzaksiya bitta ulanishga bog'liq. `pool.connect()` bilan bitta client oling:

```ts
const client = await pool.connect();
try {
  await client.query("BEGIN");
  await client.query("UPDATE accounts SET balance = balance - $1 WHERE id = $2", [amount, from]);
  await client.query("UPDATE accounts SET balance = balance + $1 WHERE id = $2", [amount, to]);
  await client.query("COMMIT");
} catch (err) {
  await client.query("ROLLBACK");
  throw err;
} finally {
  client.release();
}
```

- **Yon ta'sirlarni tranzaksiyaga ishonish.** Sequence, tashqi chaqiruv va email rollback bilan qaytmaydi. "Commit bo'ldimi" noaniq qolsa (ulanish `COMMIT` paytida uzildi), `pg_xact_status()` bilan xid holatini tekshirish mumkin (18-darsda).

## Production'da

- `pg_stat_activity` da `state = 'idle in transaction'` qatorlari va `now() - xact_start` ni kuzating: ilova tranzaksiyani ochib, qaytib kelmagan bo'lishi mumkin. Cheklov uchun `idle_in_transaction_session_timeout` (default 0, ya'ni o'chiq) va `transaction_timeout` (default 0) bor; ular odatda sessiya yoki rol darajasida qo'yiladi, `postgresql.conf` da emas.
- `pg_stat_database` da `xact_commit` va `xact_rollback` nisbati: rollback ulushi ortsa, ilova xatolarni qayta-qayta tuzatayotgan bo'lishi mumkin va har rollback dead tuple qoldiradi.
- Xato kodlari: `40001` (serialization failure) va `40P01` (deadlock) tranzaksiyani butunlay qayta ishga tushirishni talab qiladi, ularni ilova qatlamida ushlang (21-darsda).
- ORM'da "ichki tranzaksiya" savepoint ekanini bilib oling: ko'p ichma-ich chaqiruv subtransaction va xid sarfini ko'paytiradi.
- Migratsiya skriptlari DDL'ni bitta tranzaksiyada bajarsa, xato bo'lganda hech narsa yarim qolmaydi; faqat `CREATE INDEX CONCURRENTLY` kabi buyruqlar bundan mustasno (47-darsda).

## Xulosa

- ACID har harfi aniq mexanizmga tayanadi: atomarlik `pg_xact` dagi xid holatiga, isolation MVCC'ga, durability WAL'ga; consistency esa siz yozgan constraint'lar chegarasida.
- Aniq `BEGIN` bo'lmasa har buyruq o'z tranzaksiyasi; xatodan keyin tranzaksiya aborted holatda, undan faqat `ROLLBACK` yoki `ROLLBACK TO` chiqaradi. `COMMIT` ham xato berishi mumkin (deferred constraint, serialization failure).
- Rollback undo emas, xid'ni aborted deb belgilash: tez, lekin dead tuple qoldiradi. Sequence va tashqi yon ta'sirlar qaytmaydi, DDL esa qaytadi.
- Savepoint va PL/pgSQL `EXCEPTION` bloki subtransaction: yozuvda o'z xid'ini oladi, ota xid bola xid'dan kichik; ko'p subtransaction xid va pg_subtrans narxini oshiradi.
- Xid lazy beriladi: faqat o'qiydigan tranzaksiya xid sarflamaydi. `pg_current_xact_id_if_assigned()` buni bildirmasdan tekshiradi.
- Keyingi dars: xid o'zi nima, `pg_xact` (commit log) qanday ishlaydi va hint bit'lar nima uchun SELECT'ni ham yozuvga aylantiradi.
