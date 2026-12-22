---
n: 13
slug: fillfactor-hot
title: "Fillfactor va HOT update"
summary: "UPDATE har doim yangi tuple versiyasini yozadi va oddiy holatda har indeksga yangi yozuv qo'shadi. HOT (heap-only tuple) bu narxni olib tashlaydi: yangi versiya xuddi shu sahifaga tushadi va indeks tegilmaydi, agar indekslangan ustun o'zgarmasa va sahifada joy bo'lsa. Darsda HOT shartlari, HOT chain va redirect line pointer, fillfactor bilan sahifada joy zaxiralash, uning narxi (jadval kattalashadi), HOT'ni pg_stat_all_tables bilan o'lchash va VACUUM'siz sahifa ichida joy qayta ishlatilishi laboratoriyada ko'rsatiladi."
duration: 60
sources:
  - id: pg-hot
    note: "Storage bo'limi 'Heap-Only Tuples (HOT)': HOT'ning ikki sharti (indekslangan ustun o'zgarmasligi va sahifada joy bo'lishi), ikki foyda, fillfactor bilan HOT ehtimolini oshirish, pg_stat_all_tables bilan kuzatish; CREATE TABLE'dagi fillfactor tavsifi; monitoring bo'limidagi n_tup_hot_upd, n_tup_newpage_upd"
  - id: src-hot
    note: "src/backend/access/heap/README.HOT: HOT chain, HEAP_HOT_UPDATED va HEAP_ONLY_TUPLE, redirecting line pointer, indekslangan ustun ta'rifi, bitwise tenglik, summarizing indekslar, pruning va defragmentation qachon ishlashi"
  - id: rogov
    note: "PostgreSQL 14 Internals: HOT update va sahifa ichidagi tozalash uchun umumiy fon; barcha raqamlar PostgreSQL 19 laboratoriyasidan"
quiz:
  - q: "orders jadvalida (id PRIMARY KEY, status va updated_at indekssiz, customer_id indeksli). Qaysi UPDATE HOT bo'la oladi (sahifada joy yetarli deb hisoblang)?"
    options:
      - "UPDATE orders SET status = 'paid', customer_id = 7 WHERE id = 1"
      - "Hech qaysi biri: HOT optimizatsiyasi INSERT uchun, UPDATE'ga emas"
      - "UPDATE orders SET status = 'paid', updated_at = now() WHERE id = 1"
      - "UPDATE orders SET status = 'new', id = id + 1000000 WHERE id = 1"
    answer: 2
    explain: "HOT uchun o'zgargan ustunlarning birortasi birorta indeksda qatnashmasligi va yangi versiya uchun eski qator sahifasida joy bo'lishi kerak. status va updated_at hech qaysi indeksda yo'q. customer_id va id indekslangan: ularni o'zgartirish yangi indeks yozuvini talab qiladi, shuning uchun HOT emas."
  - q: "100 fillfactor bilan yaratilgan jadvalga 1000 qator yozildi, keyin ALTER TABLE ... SET (fillfactor = 70) bajarildi va har 5-qator yangilandi. Natija?"
    options:
      - "HOT deyarli bo'lmaydi: mavjud sahifalar to'la, ulardagi qatorlar qayta joylashtirilmaydi"
      - "Hamma UPDATE HOT bo'ladi: ALTER darhol har bir sahifada 30% joy bo'shatib qo'yadi"
      - "ALTER xato beradi: ma'lumoti bor jadvalning fillfactor qiymatini o'zgartirib bo'lmaydi"
      - "Indekslangan ustun yangilangandagina HOT bo'ladi, chunki fillfactor indeksga joy ochadi"
    answer: 0
    explain: "Fillfactor INSERT'da sahifani qanchagacha to'ldirishni belgilaydi, mavjud sahifalarni o'zgartirmaydi. Hujjat ham saqlash parametrini o'zgartirgach kerakli ta'sir uchun jadvalni qayta yozish kerak bo'lishi mumkinligini aytadi. Laboratoriyada ALTER'dan keyin 200 UPDATE'dan faqat 3 tasi HOT bo'ldi (to'la sahifalarda joy yo'q), fillfactor 70 bilan yaratilgan jadvalda esa 200 tasi ham HOT edi."
  - q: "pg_stat_all_tables da n_tup_upd = 200, n_tup_hot_upd = 0, n_tup_newpage_upd = 200. Bu nimani bildiradi?"
    options:
      - "Hamma UPDATE HOT bo'lgan: har yangi versiya alohida yangi HOT sahifasiga yozilgan"
      - "Jadvalda haqiqiy UPDATE bo'lmagan: 200 ta yangi sahifa INSERT hisobiga ochilgan"
      - "Yangi versiyalar eski sahifaga sig'gan, lekin indeks tufayli HOT bo'lmagan"
      - "Yangi versiyalarning hammasi boshqa sahifaga tushgan: eski sahifada joy yetmagan"
    answer: 3
    explain: "n_tup_newpage_upd yangi versiya yangi heap sahifasiga tushgan yangilashlarni sanaydi va hujjatga ko'ra ular doim non-HOT. Bu fillfactor 100 jadvalning odatiy belgisi: sahifalar to'la, joy yo'q. Indeks sabab HOT bo'lmagan, lekin yangi versiya o'sha sahifada qolgan yangilashlar n_tup_upd'da bor, n_tup_hot_upd va n_tup_newpage_upd'da yo'q."
  - q: "HOT chain'da 1-line pointer'dan 6-ga, undan 7-ga ulangan. Indeks qaysi line pointer'ga ishora qiladi va VACUUM (yoki pruning) dan keyin 1-pointer nima bo'ladi?"
    options:
      - "Indeks eng oxirgi versiyaga ishora qiladi, 1-pointer esa tozalangach LP_UNUSED bo'ladi"
      - "Indeks ildiz pointer'ga ishora qiladi, u redirect bo'lib tirik versiyaga yo'naltiradi"
      - "Indeks har versiyaga alohida yozuv saqlaydi, 1-pointer esa yozuvi bilan birga o'chadi"
      - "Indeks UPDATE paytida 7-pointer'ga qayta yo'naltiriladi, 1-pointer esa bo'shatiladi"
    answer: 1
    explain: "HOT versiyalarida indeks yozuvi yo'q: indeks ildiz line pointer'ga ishora qiladi va skan chain bo'ylab HEAP_HOT_UPDATED belgisi bilan ketadi. Ildiz tuple'i ko'rinmay qolganda pointer o'chirib bo'lmaydi (indeks unga bog'liq), shuning uchun u redirect bo'ladi. Laboratoriyada 1-pointer lp_flags = 2 bo'ldi va tirik versiya 8-pointer'ga yo'naltirdi."
  - q: "Hech qachon UPDATE/DELETE qilinmaydigan, faqat INSERT bo'ladigan log jadvali uchun fillfactor qanday tanlanadi?"
    options:
      - "30: sahifada bo'sh joy qancha ko'p bo'lsa, keyingi INSERT'lar shuncha tez bajariladi"
      - "50: HOT har qanday jadvalga kerak, shuning uchun sahifaning yarmi zaxirada turishi lozim"
      - "10: eng kichik qiymat eng xavfsiz, chunki sahifada lock to'qnashuvi kamayadi"
      - "100 (default): yangilanmaydigan jadvalda zaxira joyning hech qanday foydasi yo'q"
    answer: 3
    explain: "Hujjat: yozuvlari hech qachon yangilanmaydigan jadval uchun to'liq to'ldirish eng yaxshi. Past fillfactor sahifalarda joyni behuda band qiladi: laboratoriyada 1000 qator 100 da 18 sahifa, 70 da 25 sahifa oldi. Ortiqcha sahifa skan, keshdagi joy va zaxira hajmini oshiradi."
  - q: "id PRIMARY KEY va b indekslangan jadvalda UPDATE s SET b = b (qiymat o'zgarmaydi) bajarildi, sahifada joy yetarli. HOT bo'ladimi?"
    options:
      - "Yo'q: indekslangan ustun SET ro'yxatida ko'rinsa, UPDATE non-HOT bo'ladi"
      - "Ha: qiymat bitma-bit o'zgarmagan, yangi indeks yozuvi kerak emas"
      - "Faqat `b` PRIMARY KEY tarkibida bo'lsa HOT bo'ladi, oddiy indeksda bo'lmaydi"
      - "Faqat fillfactor 100 bo'lsa HOT bo'ladi, chunki versiya joyida yoziladi"
    answer: 1
    explain: "README.HOT: o'zgargan ustunlar bajarilish paytida eski va yangi qiymatning binary ko'rinishini solishtirib aniqlanadi. Laboratoriyada indekslangan b ustuni bir xil qiymatga yangilangan 200 UPDATE ham HOT bo'ldi, qiymat o'zgargan 200 tasi esa bo'lmadi. Shuning uchun ORM'ning 'hamma ustunni qayta yozadigan' UPDATE'i ham o'zgarmagan ustunlar uchun HOT'ni buzmaydi."
  - q: "Bitta qatorni 2000 marta alohida tranzaksiyada yangiladik va VACUUM ishlatmadik. Indekssiz yangilangan ustunli jadval 1 sahifada qoldi, yangilangan ustuniga indeks qo'yilgan jadval esa 7 sahifaga o'sdi. Nega?"
    options:
      - "Indeksli jadvalda UPDATE sekinroq bajariladi, shu vaqt ichida ko'proq yangi sahifa ochiladi"
      - "Indekssiz jadvalda UPDATE qatorni joyida qayta yozadi, shuning uchun eski versiya paydo bo'lmaydi"
      - "HOT versiyalarini sahifa pruning'i to'liq tozalaydi, non-HOT line pointer'lari VACUUM'ni kutadi"
      - "Indeksli jadvalda har UPDATE indeks nusxasini heap fayliga yozadi va u 6 sahifani egallaydi"
    answer: 2
    explain: "HOT'da oraliq versiyalar normal ish paytida (hatto SELECT paytida) butunlay olib tashlanadi va line pointer'lar qayta ishlatiladi. Non-HOT versiyalarda indeks yozuvlari bor, shuning uchun sahifa ichidagi tozalash tuple'larni olib tashlasa ham line pointer'larni bo'shatolmaydi. Natijada sahifalar o'lik line pointer'lar bilan to'ladi (sahifada 291 tagacha; 2000 / 291 = 6,9 bo'lib, 7 sahifaga mos keladi) va VACUUM kutiladi. Laboratoriyada hot_t 1 sahifa, cold_t 7 sahifa bo'ldi."
task:
  title: "HOT'ni qaytaring"
  prompt: |
    Starter `sessions` jadvalini (2000 qator) yaratadi, `last_seen` ustuniga indeks qo'yadi va har 4-qatorning `last_seen` qiymatini oshiradi. Natija: 500 ta UPDATE, hech biri HOT emas. Vazifa: starter'ni shunday o'zgartiringki, xuddi shu 500 ta UPDATE deyarli hammasi HOT bo'lsin. Jadvalni qayta yaratish mumkin.

    Talablar:

    - `sessions` jadvalining `fillfactor` qiymati 80 yoki undan kam bo'lsin;
    - `last_seen` ustuni hech qaysi indeksda qatnashmasin;
    - `pg_stat_user_tables` bo'yicha `n_tup_upd = 500` va HOT ulushi kamida 90%;
    - jadvalda 2000 qator bo'lsin.
  lang: sql
  starter: |
    create table sessions (id int primary key, user_id int, last_seen int, payload text) with (autovacuum_enabled = off);
    create index sessions_last_seen_idx on sessions (last_seen);
    insert into sessions select g, g % 50, 0, repeat('p', 100) from generate_series(1, 2000) g;
    update sessions set last_seen = last_seen + 1 where id % 4 = 0;

    select pg_stat_force_next_flush();
    select n_tup_upd, n_tup_hot_upd from pg_stat_user_tables where relname = 'sessions';
  solution: |
    create table sessions (id int primary key, user_id int, last_seen int, payload text) with (fillfactor = 70, autovacuum_enabled = off);
    insert into sessions select g, g % 50, 0, repeat('p', 100) from generate_series(1, 2000) g;
    update sessions set last_seen = last_seen + 1 where id % 4 = 0;

    select pg_stat_force_next_flush();
    select n_tup_upd, n_tup_hot_upd from pg_stat_user_tables where relname = 'sessions';
  solutionNotes: |
    - HOT uchun ikki shart birga bajarilishi kerak. Starter'da ikkalasi ham buzilgan: `last_seen` indekslangan (yangi qiymat indeks yozuvini talab qiladi) va sahifalar to'la (fillfactor 100), shuning uchun yangi versiya boshqa sahifaga tushadi.
    - Faqat indeksni olib tashlash yetmaydi: sahifalar to'la qolsa, joy yo'q va `n_tup_newpage_upd` oshadi. Faqat fillfactor'ni tushirish ham yetmaydi: indeks bor ekan, joy bo'lsa ham UPDATE non-HOT.
    - `fillfactor` faqat yangi yoziladigan sahifalarga ta'sir qiladi, shuning uchun jadval fillfactor bilan qayta yaratildi (mavjud jadvalda `ALTER TABLE ... SET (fillfactor)` dan keyin qayta yozish kerak: `VACUUM FULL`, 33-dars).
    - Indeksni faqat `last_seen` bo'yicha qidirish yoki saralash kerak bo'lmasa olib tashlash mumkin. Kerak bo'lsa, tanlov: tez-tez yangilanadigan ustun uchun indeksdan voz kechish yoki HOT'dan voz kechish.
    - Production'da qiymatni `n_tup_hot_upd / n_tup_upd` bilan o'lchang va fillfactor'ni ish yukiga qarab tanlang; kichik fillfactor jadvalni kattalashtiradi.
  checklist:
    - "fillfactor jadval darajasida 80 yoki kamroq qilingan"
    - "last_seen ustunidagi indeks olib tashlangan"
    - "Jadval qayta yaratilgan (mavjud sahifalarga fillfactor ta'sir qilmaydi)"
    - "HOT ulushi n_tup_hot_upd / n_tup_upd bilan o'lchangan"
---

## Muammo

`sessions` jadvalida har so'rovda `UPDATE sessions SET last_seen = now() WHERE id = $1` bajariladi. Jadvalda bir nechta indeks bor (id bo'yicha PRIMARY KEY, `user_id` bo'yicha qidirish uchun). Qator o'zgarishi qiymatli ma'lumotni emas, faqat bitta vaqt belgisini o'zgartiradi, lekin natija og'ir: yangi tuple versiyasi yoziladi, har indeksga yangi yozuv qo'shiladi, eskilari VACUUM kutadi. Bunday UPDATE soniyasiga minglab bo'lsa, jadval ham, indekslar ham tez shishadi.

MVCC'da UPDATE ichida INSERT yotadi (9-dars). Savol: bu INSERT'ning hammasi shartmi? Agar yangi versiya eski bilan bir sahifada bo'lsa va indeks kalitlari bir xil bo'lsa, indeksga hech narsa qo'shmasa ham bo'ladi. Aynan shuni HOT (Heap-Only Tuple) qiladi. U ishlashi uchun sahifada joy bo'lishi kerak, shuning uchun jadvalning har sahifasida ataylab joy qoldirish mumkin: bu fillfactor.

## Asosiy g'oya

HOT update'ning ikki sharti hujjatda aniq aytilgan:

1. UPDATE jadval indekslarida qatnashadigan hech bir ustunni o'zgartirmaydi (summarizing indekslar bundan mustasno; core'da bitta shunday indeks bor: BRIN).
2. Eski qator turgan sahifada yangi versiya uchun yetarli joy bor.

Shartlar bajarilsa, ikki foyda bor. Birinchisi: yangi versiya uchun indeks yozuvi kerak emas (summarizing indekslar baribir yangilanishi mumkin). Ikkinchisi: qator bir necha marta yangilanganda eng eski va eng yangidan boshqa versiyalar normal ish paytida (hatto `SELECT` paytida) butunlay olib tashlanadi, VACUUM kutilmaydi.

Fillfactor esa ikkinchi shartni ta'minlaydi. `fillfactor` jadval storage parametri, 10 dan 100 gacha foiz, default 100 (to'liq to'ldirish). Kichikroq qiymatda INSERT sahifani faqat shu foizgacha to'ldiradi, qolgani sahifadagi qatorlarni yangilash uchun zaxira. Hujjat: yozuvlari hech qachon yangilanmaydigan jadvalga to'liq to'ldirish eng yaxshi, ko'p yangilanadigan jadvalga kichikroq fillfactor mos.

## Chuqurroq: HOT ichida

### HOT chain

8 va 9-darslarda ko'rdik: UPDATE yangi tuple'ni yozadi va eskisining `t_ctid` ini unga yo'naltiradi. Oddiy UPDATE'da yangi tuple uchun indekslarga ham yozuv qo'shiladi. HOT'da esa yangi versiya `HEAP_ONLY_TUPLE` belgisini oladi (unga hech bir indeks ishora qilmaydi), oldingisi `HEAP_HOT_UPDATED` bilan belgilanadi. Indeks yozuvi faqat eng birinchi (ildiz) line pointer'ga ishora qiladi.

```mermaid
flowchart LR
    I["indeks yozuvi"] --> L1["lp 1 (ildiz)"]
    L1 -->|"t_ctid, HOT_UPDATED"| L6["lp 6 (ONLY_TUPLE)"]
    L6 -->|"t_ctid, HOT_UPDATED"| L7["lp 7 (ONLY_TUPLE)"]
    L7 -->|"t_ctid"| L8["lp 8: eng yangi versiya"]
```

Indeks orqali skan ildizdan boshlab `HEAP_HOT_UPDATED` bo'yicha oldinga yuradi. Chain butunlay bir sahifada bo'lgani uchun qo'shimcha sahifa o'qilmaydi. Ketma-ket skan chain'ga e'tibor bermaydi: u sahifadagi har line pointer'ni ko'radi. Chain faqat bitta sahifada bo'lishi kerak: agar yangi versiya boshqa sahifaga ketsa yoki indekslangan ustun o'zgarsa, chain tugaydi va yangi versiya oddiy indeks yozuvlarini oladi.

Eski versiyalar ko'rinmay qolganda sahifa ichidagi tozalash (pruning) ularni olib tashlaydi (34-darsda batafsil). Ildiz tuple'ining joyini qaytarish mumkin, lekin line pointer'ni emas: indeks unga ishora qiladi. Shuning uchun u redirecting line pointer'ga aylanadi, `lp_flags = 2` (LP_REDIRECT, 8-dars), tirik versiyaga yo'naltiradi. Oraliq versiyalarning line pointer'lari esa to'liq bo'shaydi, chunki hech bir indeks ularga ishora qilmaydi.

Pruning ham qo'shimcha narx: README.HOT bo'yicha u sahifaga birinchi kirishda, sahifada tozalanishi mumkin tuple'lar bo'lsa va bo'sh joy `max(fillfactor zaxirasi, sahifaning 10%)` dan kam bo'lsa yoki oldingi UPDATE joy topa olmagan bo'lsa ishga tushadi. Sahifaning cleanup lock'ini olish kerak; olinmasa, tozalash keyinga qoladi.

### "Indekslangan ustun" nimani anglatadi

Hujjat ta'rifi keng: indeks ta'rifida qatnashgan istalgan ustun, shu jumladan qisman (partial) indeks predikatida tekshiriladigan, lekin indeksda saqlanmaydigan ustun ham. Expression indeksdagi ifodaga kirgan ustun ham. Shu sabab `WHERE status = 'active'` predikatli indeks `status` ustunini HOT uchun "yoqib qo'yadi". O'zgargan ustunlar bajarilish paytida eski va yangi qiymatning binary ko'rinishini solishtirib aniqlanadi: qiymat aslida o'zgarmagan bo'lsa, UPDATE ro'yxatida bo'lsa ham, u "o'zgarmagan" hisoblanadi.

### Fillfactor narxi

Bepul narsa yo'q. Fillfactor 70 bo'lsa, jadval 1 / 0,7 = 1,4 baravar kattaroq bo'lishi mumkin: har sahifada qatorlar kam, ketma-ket skan sahifalarni ko'p o'qiydi, buffer keshiga ma'lumot kam sig'adi (14-dars), zaxira va replikatsiya hajmi oshadi. Zaxira joy qancha kerakligi yangilanish xarakteriga bog'liq: har UPDATE yangi versiya qo'shadi va eski versiyalar pruning yoki VACUUM bilan tozalanguncha joy egallaydi, shu davrda sahifada joy bo'lishi kerak.

Indekslarning ham o'z fillfactor'i bor. B-tree uchun default 90: barg sahifalari boshlang'ich qurishda va o'ng tomonga qo'shishda shu foizgacha to'ldiriladi. Bu heap fillfactor'idan alohida parametr (`CREATE INDEX ... WITH (fillfactor = N)`), va HOT bilan bevosita bog'liq emas.

Fillfactor faqat yangi yoziladigan sahifalarga ta'sir qiladi. `ALTER TABLE ... SET (fillfactor = 70)` mavjud sahifalarni qayta joylashtirmaydi; hujjat saqlash parametrini o'zgartirgach jadvalni qayta yozish kerak bo'lishi mumkinligini aytadi (`VACUUM FULL`, `CLUSTER`, `pg_repack`; 33 va 16-darslar).

### O'lchash

`pg_stat_all_tables` (va `pg_stat_user_tables`) uch ustuni kerak: `n_tup_upd` (hamma yangilashlar), `n_tup_hot_upd` (HOT bo'lganlar) va `n_tup_newpage_upd` (yangi versiya yangi sahifaga tushgan, doim non-HOT). HOT ulushi `n_tup_hot_upd / n_tup_upd`. Past ulush uchun ikki sabab bor: indekslangan ustun yangilanyapti (u holda `n_tup_newpage_upd` ham kichik bo'lishi mumkin) yoki sahifada joy yo'q (`n_tup_newpage_upd` katta).

## Misol: HOT'ni va fillfactor'ni o'lchaymiz

Birinchi tajriba: bir xil 1000 qator, uch jadval. `t100` fillfactor 100 bilan, `t70` fillfactor 70 bilan yaratilgan, `talt` esa 100 bilan to'ldirilib, keyin `ALTER` qilingan. Hammasida har 5-qator yangilanadi (indekslanmagan ustun). Statistika hisoblagichlarini `pg_stat_force_next_flush()` darhol ko'rinadigan qiladi.

```pg run
create table t100 (id int primary key, balance int, note text) with (fillfactor = 100, autovacuum_enabled = off);
create table t70 (id int primary key, balance int, note text) with (fillfactor = 70, autovacuum_enabled = off);
create table talt (id int primary key, balance int, note text) with (autovacuum_enabled = off);
insert into t100 select g, 0, repeat('x', 100) from generate_series(1, 1000) g;
insert into t70 select g, 0, repeat('x', 100) from generate_series(1, 1000) g;
insert into talt select g, 0, repeat('x', 100) from generate_series(1, 1000) g;
alter table talt set (fillfactor = 70);
select pg_relation_size('t100') / 8192 as pages100, pg_relation_size('t70') / 8192 as pages70, pg_relation_size('talt') / 8192 as pages_alt;

update t100 set balance = balance + 1 where id % 5 = 0;
update t70 set balance = balance + 1 where id % 5 = 0;
update talt set balance = balance + 1 where id % 5 = 0;
select pg_stat_force_next_flush();
select relname, n_tup_upd, n_tup_hot_upd, n_tup_newpage_upd from pg_stat_user_tables order by relname;
select pg_relation_size('t100') / 8192 as pages100, pg_relation_size('t70') / 8192 as pages70;
```

```text
 pages100 | pages70 | pages_alt
----------+---------+-----------
 18       | 25      | 18
(1 row)

 pg_stat_force_next_flush
--------------------------

(1 row)

 relname | n_tup_upd | n_tup_hot_upd | n_tup_newpage_upd
---------+-----------+---------------+-------------------
 t100    | 200       | 0             | 200
 t70     | 200       | 200           | 0
 talt    | 200       | 3             | 197
(3 rows)

 pages100 | pages70
----------+---------
 21       | 25
(1 row)
```

Tahlil. `t70` 25 sahifa egalladi, `t100` 18: bir xil ma'lumot uchun fillfactor 70 jadvalni ancha kattalashtiradi. `talt` 18 sahifada qoldi: `ALTER` mavjud sahifalarga ta'sir qilmadi. Keyin 200 yangilanish: `t100` da nol HOT, hammasi (200) yangi sahifaga tushdi va jadval 21 sahifaga o'sdi. `t70` da 200 tasi ham HOT, jadval 25 da qoldi. `talt` da 200 tadan atigi 3 tasi HOT bo'ldi, qolgani yangi sahifalarga ketdi: sahifalar to'la, ALTER ularni bo'shatmadi.

Ikkinchi tajriba: HOT chain'ni sahifada ko'ramiz (pageinspect, 8-9-darslar). Beshta qatorli jadvalda 1-qatorni uch marta yangilaymiz.

```pg run
create extension pageinspect;
create table t (id int primary key, balance int) with (autovacuum_enabled = off);
insert into t select g, 0 from generate_series(1, 5) g;
update t set balance = 1 where id = 1;
update t set balance = 2 where id = 1;
update t set balance = 3 where id = 1;
select lp, lp_flags, t_ctid,
       array(select f from unnest((heap_tuple_infomask_flags(t_infomask, t_infomask2)).raw_flags) f where f in ('HEAP_HOT_UPDATED', 'HEAP_ONLY_TUPLE')) as hot_flags
from heap_page_items(get_raw_page('t', 0)) where lp = 1 or lp > 5 order by lp;

vacuum t;
select lp, lp_flags, lp_off, lp_len from heap_page_items(get_raw_page('t', 0)) where lp = 1 or lp > 5 order by lp;
select ctid, * from t where id = 1;
```

```text
 lp | lp_flags | t_ctid | hot_flags
----+----------+--------+------------------------------------
 1  | 1        | (0,6)  | {HEAP_HOT_UPDATED}
 6  | 1        | (0,7)  | {HEAP_HOT_UPDATED,HEAP_ONLY_TUPLE}
 7  | 1        | (0,8)  | {HEAP_HOT_UPDATED,HEAP_ONLY_TUPLE}
 8  | 1        | (0,8)  | {HEAP_ONLY_TUPLE}
(4 rows)

 lp | lp_flags | lp_off | lp_len
----+----------+--------+--------
 1  | 2        | 8      | 0
 6  | 0        | 0      | 0
 7  | 0        | 0      | 0
 8  | 1        | 8032   | 32
(4 rows)

 ctid  | id | balance
-------+----+---------
 (0,8) | 1  | 3
(1 row)
```

Birinchi jadvalda 1-line pointer ildiz: faqat `HEAP_HOT_UPDATED` belgisiga ega va `t_ctid` uni 6-ga yo'naltiradi. 6 va 7 ham `HEAP_ONLY_TUPLE` (indeks yozuvi yo'q) va ham `HEAP_HOT_UPDATED`, 8 esa chain oxiri: faqat `HEAP_ONLY_TUPLE`. VACUUM'dan keyin 1-pointer `lp_flags = 2` (redirect) bo'ldi, `lp_off = 8` endi manzil, `lp_len = 0`: tuple yo'q. 6 va 7 butunlay bo'shadi (`lp_flags = 0`, unused), 8 esa yagona tirik versiya. `id = 1` ni qidirgan indeks hamon 1-pointer'ga boradi, uni redirect 8-ga o'tkazadi (`ctid = (0,8)`).

Uchinchi tajriba: indekslangan va indekslanmagan ustun. `s` jadvalida fillfactor 50 (joy yetarli), `b` ustuniga indeks qo'yilgan, `a` indekssiz.

```pg run
create table s (id int primary key, a int, b int, note text) with (fillfactor = 50, autovacuum_enabled = off);
create index s_b_idx on s (b);
insert into s select g, 0, 0, repeat('x', 100) from generate_series(1, 1000) g;
update s set a = 1 where id <= 200;
update s set b = 0 where id > 200 and id <= 400;
update s set b = 1 where id > 400 and id <= 600;
select pg_stat_force_next_flush();
select n_tup_upd, n_tup_hot_upd, n_tup_newpage_upd from pg_stat_user_tables where relname = 's';
```

```text
 pg_stat_force_next_flush
--------------------------

(1 row)

 n_tup_upd | n_tup_hot_upd | n_tup_newpage_upd
-----------+---------------+-------------------
 600       | 400           | 0
(1 row)
```

Uchta 200 qatorli UPDATE: indekssiz `a` ni yangilash, indekslangan `b` ni o'sha qiymatga (0 ga) yangilash va `b` ni haqiqatan o'zgartirish (0 dan 1 ga). Jami 600 yangilashdan 400 tasi HOT. Birinchi ikki guruh HOT bo'ldi, uchinchisi yo'q. Ikkinchi guruh qiymat o'zgarmaganini bitma-bit tenglik ko'rsatdi. Uchinchi guruhda joy yetarli edi, shuning uchun `n_tup_newpage_upd` nol: yangi versiya shu sahifada qoldi, lekin indeks sabab HOT emas. Demak HOT bo'lmasligi sabablari ikki xil, ularni shu ikki ustun ajratadi.

To'rtinchi tajriba: VACUUM'siz sahifa ichida joy qayta ishlatilishi. Bitta qatorni 2000 marta, har safar alohida tranzaksiyada yangilaymiz (protsedura ichida `COMMIT` bilan). `hot_t` da yangilanadigan `v` ustuni indekssiz, `cold_t` da indeksli.

```pg run
create table hot_t (id int primary key, v int, note text) with (autovacuum_enabled = off);
create table cold_t (id int primary key, v int, note text) with (autovacuum_enabled = off);
create index cold_t_v_idx on cold_t (v);
insert into hot_t values (1, 0, repeat('x', 100));
insert into cold_t values (1, 0, repeat('x', 100));
create procedure bump(n int) language plpgsql as $$
begin
  for i in 1..n loop
    update hot_t set v = v + 1 where id = 1;
    update cold_t set v = v + 1 where id = 1;
    commit;
  end loop;
end $$;
call bump(2000);
select pg_stat_force_next_flush();
select relname, n_tup_upd, n_tup_hot_upd, n_dead_tup from pg_stat_user_tables order by relname;
select pg_relation_size('hot_t') / 8192 as hot_pages, pg_relation_size('cold_t') / 8192 as cold_pages;
```

```text
 pg_stat_force_next_flush
--------------------------

(1 row)

 relname | n_tup_upd | n_tup_hot_upd | n_dead_tup
---------+-----------+---------------+------------
 cold_t  | 2000      | 0             | 2000
 hot_t   | 2000      | 2000          | 24
(2 rows)

 hot_pages | cold_pages
-----------+------------
 1         | 7
(1 row)
```

2000 yangilashdan keyin `hot_t` hanuz bitta sahifada, `n_dead_tup` atigi 24: eski versiyalar sahifa to'lib qolishidan oldin pruning bilan olib tashlanib turdi, VACUUM bir marta ham ishlamadi. `cold_t` esa 7 sahifaga o'sdi va 2000 ta o'lik tuple hisoblanmoqda: HOT yo'q, indeks yozuvlari bor, shuning uchun line pointer'larni faqat VACUUM (indeksni ham tozalab) bo'shata oladi. Bu 8-darsdagi sahifa sig'imiga mos keladi: sahifada 291 tagacha line pointer bo'ladi, 2000 / 291 = 6,9, ya'ni 7 sahifa.

### Mashq: HOT'ni qaytaring

Starter indekslangan `last_seen` va to'la sahifalar bilan 500 yangilashni bajaradi: HOT yo'q. Jadvalni qayta yarating, shunda shu yangilashlar deyarli hammasi HOT bo'lsin. Starter oxirida statistikani chiqaradi (`pg_stat_force_next_flush`).

```pg run
create table sessions (id int primary key, user_id int, last_seen int, payload text) with (autovacuum_enabled = off);
create index sessions_last_seen_idx on sessions (last_seen);
insert into sessions select g, g % 50, 0, repeat('p', 100) from generate_series(1, 2000) g;
update sessions set last_seen = last_seen + 1 where id % 4 = 0;

select pg_stat_force_next_flush();
select n_tup_upd, n_tup_hot_upd from pg_stat_user_tables where relname = 'sessions';
```

```pg test
select 'fillfactor 80 yoki kamroq' as test,
       coalesce((select split_part(o, '=', 2)::int from pg_class c, unnest(c.reloptions) o
                 where c.oid = 'sessions'::regclass and o like 'fillfactor=%'), 100) <= 80 as ok;
select 'last_seen indekslarda qatnashmaydi' as test,
       not exists (select 1 from pg_indexes where tablename = 'sessions' and indexdef like '%last_seen%') as ok;
select '500 ta UPDATE va HOT ulushi kamida 90%' as test,
       (select n_tup_upd = 500 and n_tup_hot_upd * 10 >= n_tup_upd * 9 from pg_stat_user_tables where relname = 'sessions') as ok;
select 'jadvalda 2000 qator' as test,
       (select count(*) from sessions) = 2000 as ok;
```

## Qachon qo'llamaslik kerak

HOT va fillfactor har jadvalga kerak emas va bepul emas.

- Faqat INSERT bo'ladigan (log, event, append-only) jadvalga past fillfactor qo'ymang. Hech narsa yangilanmaydi, zaxira joy behuda yotadi, jadval kattalashadi (1000 qator 18 o'rniga 25 sahifa).
- Fillfactor'ni "har ehtimolga" 50 qilib qo'ymang. 2 baravar kattalashgan jadval ketma-ket skanda ikki baravar ko'p sahifa o'qiydi va keshda ikki baravar ko'p joy oladi. HOT ulushi allaqachon yuqori bo'lsa (`n_tup_hot_upd / n_tup_upd` 90% dan yuqori), fillfactor'ni kamaytirish foyda bermaydi.
- Tez-tez yangilanadigan ustunga "har ehtimolga" indeks qo'ymang. `last_seen`, `updated_at`, hisoblagichlar kabi ustunlarga indeks har UPDATE'ni non-HOT qiladi. Agar bu ustun bo'yicha qidiruv shart bo'lsa, indeks narxini ongli qabul qiling yoki ma'lumotni boshqa jadvalga ajrating.
- HOT'ga tayanib uzun tranzaksiyalarni e'tiborsiz qoldirmang. Pruning faqat hech kimga ko'rinmaydigan versiyalarni olib tashlaydi; ochiq uzun tranzaksiya eski versiyalarni ushlab turadi, chain uzayadi, sahifa to'ladi va HOT joy topmay qoladi (28-dars).
- Jadval allaqachon shishgan bo'lsa, fillfactor muammoni hal qilmaydi. U faqat kelajakda joy zaxiralaydi; mavjud bloat uchun 33-dars.

## Production'da

- HOT ulushini muntazam tekshiring: `SELECT relname, n_tup_upd, n_tup_hot_upd, n_tup_newpage_upd FROM pg_stat_user_tables`. Ko'p yangilanadigan jadvalda `n_tup_hot_upd / n_tup_upd` past bo'lsa, avval sabab qaysi ekanini `n_tup_newpage_upd` bilan ajrating: katta bo'lsa joy yetmayapti (fillfactor'ni kamaytirish yordam beradi), kichik bo'lsa indekslangan ustun yangilanyapti (indeksni qayta ko'rib chiqing).
- Hisoblagichlar kumulyativ: jadval umri davomida yig'iladi. Ikki vaqt nuqtasini solishtirib o'zgarishni o'lchang, mutlaq qiymatni emas.
- Fillfactor'ni o'zgartirish jadvalni qayta yozishni talab qiladi; katta jadvalda bu qulf va hajm narxiga ega (`VACUUM FULL` kuchli qulf oladi; `pg_repack` kabi vositalar; 33 va 70-darslar). Yangi jadval yaratishda fillfactor'ni darhol belgilash osonroq.
- Boshlang'ich nuqta sifatida ko'p yangilanadigan jadvalga 80-90 atrofida qiymat sinab ko'riladi va HOT ulushi bilan o'lchanadi. Bu amaliy tajriba, hujjat aniq son bermaydi: o'z ish yukingizda o'lchang.
- ORM va "hamma ustunni yozish" odatlari: bitma-bit tenglik tufayli o'zgarmagan indekslangan ustunni UPDATE ro'yxatiga qo'shish HOT'ni buzmaydi, lekin ro'yxat va tarmoq trafigi kattalashadi (94-dars). Indeks tanlovini esa o'zgargan ustunlar bo'yicha ko'ring.
- Bu darsdagi pruning'ning ichki tafsilotlari (chain uzunligi, kutish, qulf) 34-darsda, VACUUM bilan aloqasi 30-darsda.

## Xulosa

- HOT update ikki shartda ishlaydi: o'zgargan ustunlarning hech biri biror indeksda qatnashmaydi (summarizing indekslardan tashqari) va eski qator sahifasida yangi versiya uchun joy bor. Shunda yangi versiya indeks yozuvisiz yoziladi.
- HOT chain bir sahifada: indeks ildiz line pointer'ga ishora qiladi, `t_ctid` bo'ylab `HEAP_HOT_UPDATED` / `HEAP_ONLY_TUPLE` belgilari bilan chain'ga ergashiladi. Ildiz tozalangach redirect bo'ladi (`lp_flags = 2`).
- Pruning HOT versiyalarini VACUUM'siz sahifa ichida tozalaydi va line pointer'larini qayta ishlatadi; non-HOT versiyalarning line pointer'larini faqat VACUUM bo'shatadi. Laboratoriyada 2000 yangilashdan keyin HOT jadval 1 sahifa, indeksli 7 sahifa.
- `fillfactor` (10-100, default 100; B-tree indeks uchun default 90) INSERT'da sahifada joy zaxiralaydi. U faqat yangi sahifalarga ta'sir qiladi va jadvalni kattalashtiradi: 1000 qator 100 da 18, 70 da 25 sahifa.
- HOT'ni `pg_stat_all_tables` ning `n_tup_upd`, `n_tup_hot_upd`, `n_tup_newpage_upd` ustunlari bilan o'lchang: joy yetmasa newpage, indekslangan ustun sabab bo'lsa ikkalasi ham kichik. Keyingi dars: buffer manager.
