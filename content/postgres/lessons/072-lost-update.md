---
n: 72
slug: lost-update
title: "Lost update va optimistic concurrency naqshlari"
summary: "Lost update ilova darajasida qanday paydo bo'ladi (o'qi, hisobla, yoz) va PostgreSQL'da uni yopishning to'rt yo'li: atomik UPDATE (SET x = x + n), pessimistic locking (SELECT FOR UPDATE), optimistic concurrency (version ustuni va rows affected tekshiruvi, compare-and-set) hamda REPEATABLE READ/SERIALIZABLE'da 40001 va qayta urinish. Read Committed'da WHERE qayta tekshirilishi version tekshiruvini qanday ishlatadi; qaysi naqsh qachon tanlanadi."
duration: 55
sources:
  - id: pg-isolation
    note: "mvcc.sgml, Read Committed va Repeatable Read: ikkinchi yangilovchi birinchi tranzaksiya tugashini kutadi, commit bo'lsa WHERE yangilangan versiyada qayta tekshiriladi (Read Committed) yoki 'could not serialize access due to concurrent update' xatosi (Repeatable Read), ilova butun tranzaksiyani qayta bajarishi kerak"
  - id: ddia
    note: "Kleppmann, 'Designing Data-Intensive Applications', tranzaksiyalar bobi: lost update muammosi va yechimlari (atomik yozuv operatsiyalari, aniq qulflash, compare-and-set, ba'zi izolyatsiya darajalarida avtomatik aniqlash). Postgres'ga xos faktlar PostgreSQL 19 hujjati va laboratoriya natijasidan"
  - id: berenson
    note: "Berenson va boshq., 'A Critique of ANSI SQL Isolation Levels': Lost Update anomaliyasi (P4) ta'rifi va snapshot isolation'ning uni oldini olishi"
quiz:
  - q: "Ikki mijoz `balance = 100` ni o'qidi. A ilovada 100 + 50 hisoblab `UPDATE accounts SET balance = 150` yubordi, B esa 100 + 30 hisoblab `SET balance = 130` yubordi. Qaysi o'zgartirish READ COMMITTED da lost update'ni yo'q qiladi?"
    options:
      - "Ikkala UPDATE'ni `BEGIN ... COMMIT` ga o'rash: tranzaksiya o'z-o'zidan himoya qiladi"
      - "O'qishdan oldin `SET TRANSACTION READ ONLY` qo'yish"
      - "`balance` ustuniga indeks qo'yish"
      - "Qiymatni ilovada emas, bazada hisoblash: `UPDATE accounts SET balance = balance + 50` (va `+ 30`): ikkinchi yangilovchi birinchisini kutadi va yangilangan qiymatdan davom etadi"
    answer: 3
    explain: "Oddiy tranzaksiya READ COMMITTED da buni hal qilmaydi: SELECT va UPDATE orasida boshqa tranzaksiya qatorni o'zgartira oladi. Atomik ifodada esa qator qulflanganda UPDATE yangilangan versiyani oladi va ifodani qayta hisoblaydi (22-dars), shuning uchun 100 + 50 + 30 = 180 chiqadi."
  - q: "REPEATABLE READ tranzaksiyasida mijoz balansni o'qidi, hisobladi va `UPDATE` qildi. O'rtada boshqa tranzaksiya shu qatorni yangilab commit qilgan edi. Nima bo'ladi?"
    options:
      - "UPDATE jimgina yangi qiymat ustiga yozadi, lost update bo'ladi"
      - "UPDATE `could not serialize access due to concurrent update` (40001) xatosi bilan tugaydi; ilova butun tranzaksiyani qayta bajaradi"
      - "UPDATE yangilangan qatorni o'tkazib yuboradi va 0 qator o'zgartiradi"
      - "Deadlock xatosi (40P01)"
    answer: 1
    explain: "Hujjat: REPEATABLE READ tranzaksiyasi o'z snapshot'idan keyin boshqalar o'zgartirgan qatorni o'zgartira olmaydi, shuning uchun xato beradi va ilova qayta urinishi kerak. Shu bilan PostgreSQL'da REPEATABLE READ lost update'ni xato orqali oldini oladi."
  - q: "`UPDATE docs SET body = $1, version = version + 1 WHERE id = $2 AND version = $3` 0 qator o'zgartirdi. Bu nimani bildiradi va nima qilish kerak?"
    options:
      - "Mijoz o'qiganidan beri qator o'zgargan (yoki o'chirilgan): konflikt. Ilova yangi holatni qayta o'qib, foydalanuvchiga ko'rsatadi yoki qayta urinadi"
      - "Server xatosi: buyruqni o'sha holicha qayta yuborish kerak"
      - "Qator qulflangan: bir necha soniya kutib davom etish kerak"
      - "Hech narsa: 0 qator doim muvaffaqiyat"
    answer: 0
    explain: "Versiya tekshiruvi compare-and-set vazifasini bajaradi: faqat o'qilgan versiya hali joriy bo'lsa yozadi. 0 qator konflikt belgisi (qator o'zgargan yoki o'chirilgan). Bu xato emas, shuning uchun ilova rows affected ni tekshirishi shart, aks holda lost update jim qoladi."
  - q: "Qaysi holatda pessimistik yondashuv (`SELECT ... FOR UPDATE`) optimistikdan (version ustuni) afzal?"
    options:
      - "Foydalanuvchi forma ochib 10 daqiqa o'ylab, keyin saqlaydi"
      - "Qator deyarli hech qachon parallel o'zgartirilmaydi"
      - "Bitta qatorga ko'p parallel yozuvchi keladi, konflikt tez-tez va qayta urinish qimmat (masalan, tashqi servisni chaqirish bor), qulfni ushlab turish esa qisqa"
      - "Mijoz va server orasida HTTP bor"
    answer: 2
    explain: "Qulf konfliktni darhol navbatga aylantiradi, urinishlar bekor ketmaydi. Optimistik yondashuv konflikt kam bo'lganda yaxshi: qulfsiz o'qiydi va faqat yozishda tekshiradi. Forma uzoq ochiq bo'lsa, qulfni shuncha ushlab bo'lmaydi (tranzaksiya ochiq qoladi, 28-dars), shuning uchun u yerda optimistik tanlanadi."
  - q: "READ COMMITTED da A va B bir vaqtda `UPDATE docs SET ..., version = version + 1 WHERE id = 1 AND version = 5` yubordi. Ikkinchi UPDATE bilan nima bo'ladi?"
    options:
      - "Ikkalasi ham muvaffaqiyatli: har biri o'z snapshot'ida version = 5 ni ko'radi"
      - "Ikkinchisi birinchi tranzaksiya tugashini kutadi; birinchisi commit qilgach WHERE yangilangan versiyada qayta tekshiriladi (version endi 6), shart mos kelmaydi va 0 qator o'zgaradi"
      - "Ikkinchisi darhol 40001 xatosi oladi"
      - "Ikkinchisi version = 6 ga qayta yoziladi va muvaffaqiyatli bo'ladi"
    answer: 1
    explain: "mvcc.sgml: Read Committed da ikkinchi yangilovchi kutadi, birinchisi commit qilsa qidiruv sharti yangilangan versiyada qayta baholanadi (EvalPlanQual, 22-dars). Shart endi mos kelmagani uchun qator o'tkazib yuboriladi. Aynan shu version tekshiruvini xavfsiz qiladi."
  - q: "Veb forma ma'lumotni 10 daqiqadan keyin saqlaydi. Nega bu yerda `SELECT ... FOR UPDATE` ni forma ochilganda boshlash yomon g'oya, version ustuni esa mos?"
    options:
      - "FOR UPDATE faqat bitta ustunni qulflaydi"
      - "Version ustuni qatorlarni tezroq o'qitadi"
      - "FOR UPDATE web'da ishlamaydi, chunki HTTP stateless"
      - "Qulf 10 daqiqa ushlab turilardi: tranzaksiya ochiq qoladi (`idle in transaction`), boshqa yozuvchilar kutadi va vakuum to'xtaydi; version esa hech narsani ushlab turmaydi va faqat saqlash paytida tekshiriladi"
    answer: 3
    explain: "Qator qulfi tranzaksiya oxirigacha ushlanadi (66-dars). Foydalanuvchi o'ylash vaqtini qulf ostida o'tkazish ulanish va qulfni band qiladi. Optimistik naqsh o'qish va yozishni ikki alohida qisqa tranzaksiyaga ajratadi, ular orasidagi o'zgarishni esa version aniqlaydi."
task:
  title: "Versiya tekshiruvi bilan yozish"
  prompt: |
    `docs` jadvalida `id = 1` qator `version = 1` da turibdi. Ikki mijoz (A va B) ikkalasi ham `version = 1` ni o'qigan va tahrirlab saqlamoqchi. Starter ikkala yozuvni ketma-ket bajaradi, lekin B ning `UPDATE`'ida versiya tekshiruvi yo'q: u A ning o'zgarishini jimgina ustidan yozadi. `answer` jadvali har mijoz uchun nechta qator o'zgartirganini (`updated`) saqlaydi.

    B ning `UPDATE`'ini optimistik qiling: `WHERE` ga o'qilgan versiya (`version = 1`) sharti qo'shilsin. Shunda B ning yozuvi 0 qator o'zgartiradi, A ning tahriri saqlanadi va versiya 2 bo'lib qoladi.

    Tekshiruv: `answer` da A uchun 1, B uchun 0; `docs` da `body = 'A edit'` va `version = 2`.
  lang: sql
  starter: |
    create table docs (id int primary key, body text not null, version int not null default 1);
    insert into docs values (1, 'original');

    create table answer (client text, updated int);

    -- A: o'qilgan versiya 1
    with u as (
      update docs set body = 'A edit', version = version + 1
      where id = 1 and version = 1
      returning 1
    )
    insert into answer select 'A', count(*) from u;

    -- B: ham versiya 1 ni o'qigan, lekin tekshiruv yo'q
    with u as (
      update docs set body = 'B edit', version = version + 1
      where id = 1
      returning 1
    )
    insert into answer select 'B', count(*) from u;

    select * from answer order by client;
    select id, body, version from docs;
  solution: |
    create table docs (id int primary key, body text not null, version int not null default 1);
    insert into docs values (1, 'original');

    create table answer (client text, updated int);

    -- A: o'qilgan versiya 1
    with u as (
      update docs set body = 'A edit', version = version + 1
      where id = 1 and version = 1
      returning 1
    )
    insert into answer select 'A', count(*) from u;

    -- B: ham versiya 1 ni o'qigan, endi tekshiruv bor
    with u as (
      update docs set body = 'B edit', version = version + 1
      where id = 1 and version = 1
      returning 1
    )
    insert into answer select 'B', count(*) from u;

    select * from answer order by client;
    select id, body, version from docs;
  solutionNotes: |
    - `WHERE id = 1 AND version = 1` compare-and-set vazifasini bajaradi: yozuv faqat qator hali B o'qigan holatda bo'lsa o'tadi. A ning yozuvi versiyani 2 qildi, shuning uchun B ning sharti mos kelmaydi va 0 qator o'zgaradi.
    - 0 qator xato emas, konflikt belgisi. Haqiqiy ilovada rows affected tekshiriladi: 0 bo'lsa B yangi holatni qayta o'qiydi va foydalanuvchiga ko'rsatadi yoki o'zgarishni qayta qo'llaydi.
    - Starter'da B'ning yozuvi `body = 'B edit'` qilib A ning tahririni yo'qotardi (lost update) va hech qanday xato bermasdi.
    - Haqiqiy parallel holatda ham natija shunday: Read Committed da ikkinchi UPDATE birinchisini kutadi va commit'dan keyin `version = 1` sharti qayta baholanib, mos kelmaydi (22-dars).
  checklist:
    - "B ning UPDATE'i WHERE da version = 1 shartini o'z ichiga oladi"
    - "answer: A uchun updated = 1, B uchun updated = 0"
    - "docs da body = 'A edit' va version = 2"
    - "B ning o'zgartirishi A ning tahririni ustidan yozmaydi"
---

## Muammo

Bank ilovasi hisob qoldig'ini yangilaydi: server `SELECT balance FROM accounts WHERE id = 1` qiladi, ilova mantiqida `balance + 50` ni hisoblaydi, keyin `UPDATE accounts SET balance = 150 WHERE id = 1` yuboradi. Bir vaqtda ikkinchi so'rov ham qoldiqni 100 deb o'qib, `130` yozadi. Natija 130: 50 so'm yo'qoldi. Hech qanday xato yo'q, log toza, qator bor, faqat uning qiymati noto'g'ri. Bunday xato oy oxirida buxgalteriya hisobi mos kelmay qolgandagina topiladi.

Bu lost update: ikki tranzaksiya bir qiymatni o'qiydi, har biri o'z natijasini hisoblaydi va ikkinchi yozuv birinchisini jimgina ustidan yozadi. Anomaliyaning ta'rifi 21-darsda, Read Committed da `UPDATE` qanday ishlashi 22-darsda. Bu darsda amaliy savol: uni qanday yopamiz va qaysi usulni qachon tanlaymiz. Yo'llar to'rtta: atomik `UPDATE`, pessimistik qulf, optimistik versiya tekshiruvi va izolyatsiya darajasi + qayta urinish.

## Asosiy g'oya

### Muammoning shakli

Lost update `SELECT` va `UPDATE` orasidagi bo'shliqda yashaydi. Ilova qiymatni o'qib, bazadan tashqarida (kodda, brauzerda, foydalanuvchi boshida) o'zgartiradi, keyin natijani yozadi. Bu vaqt oralig'ida qator boshqa tomonidan o'zgargan bo'lishi mumkin va oddiy yozuv buni bilmaydi. Berenson va boshqalarning tasnifida bu `P4: Lost Update`, DDIA esa shu muammoning to'rt yechimini sanaydi.

Hamma yechimning g'oyasi bir: o'qish va yozishni yo'qotib bo'lmaydigan darajada bog'lash. Farq bog'lash qaerda amalga oshishida: bazaning bitta ifodasida, qulfda, yozuv shartida yoki izolyatsiya xatosida.

### 1. Atomik UPDATE

Eng oddiy va ko'pincha eng yaxshi: hisobni bazaga topshiring.

```sql
UPDATE accounts SET balance = balance + 50 WHERE id = 1;
```

Read Committed da (22-dars) bu buyruq qatorni topganda boshqa tranzaksiya uni yangilab ulgurgan bo'lsa, birinchisi commit bo'lishini kutadi va ifodani yangilangan versiyada qayta hisoblaydi. O'qish-yozish orasida bo'shliq yo'q. Cheklov: bu faqat qiymatni bazaning o'zi hisoblay oladigan holatda ishlaydi (`x = x + n`, `counter = counter + 1`). Ilovada murakkab qaror (masalan, matn tahriri) bo'lsa, boshqa usul kerak.

### 2. Pessimistik qulf

`SELECT ... FOR UPDATE` qatorni o'qish bilan birga qulflaydi (66-dars): boshqa yozuvchilar qulf ushlanguncha kutadi.

```sql
BEGIN;
SELECT balance FROM accounts WHERE id = 1 FOR UPDATE;
-- ilova hisoblaydi
UPDATE accounts SET balance = $1 WHERE id = 1;
COMMIT;
```

Pessimistic locking konfliktni oldindan to'sadi: o'qiganingizdan keyin hech kim shu qatorni o'zgartirmaydi. Narxi: qulf tranzaksiya oxirigacha ushlanadi, shuning uchun bu bo'lak qisqa bo'lishi shart (tashqi chaqiruv va foydalanuvchi kutishi yo'q). Bir nechta qatorni qulflasangiz, tartibni izchil qiling, aks holda deadlock (67-dars).

### 3. Optimistik yondashuv: version ustuni

Optimistic concurrency control hech narsani oldindan qulflamaydi. U konflikt kam bo'ladi deb o'ylaydi, o'qiganida qatorning versiyasini eslab qoladi va yozganda "versiya hali o'sha" shartini qo'yadi:

```sql
UPDATE docs
SET body = $1, version = version + 1
WHERE id = $2 AND version = $3;
```

Buyruq rows affected ni qaytaradi. 1 bo'lsa yozuv o'tdi, 0 bo'lsa qator o'zgargan (yoki o'chirilgan) va ilova konfliktni hal qiladi. Bu compare-and-set: yozuv faqat kutilgan holat hali joriy bo'lsa o'tadi. U ilova darajasida quriladi, bazaga alohida mexanizm kerak emas, faqat `version` ustuni.

Nima uchun bu parallel holatda ham xavfsiz? Read Committed da ikkinchi `UPDATE` qatorni topadi, birinchi tranzaksiya uni qulflab ushlab turganini ko'radi va uning tugashini kutadi. Commit bo'lgach `WHERE` shartini yangilangan versiyada qayta baholaydi (22-dars): `version` endi 6, shart `version = 5` mos kelmaydi, qator o'tkazib yuboriladi va 0 qator o'zgaradi. Ya'ni bazaning o'zi tekshiruvni "o'qish-yozish" bo'shlig'isiz bajaradi. DDIA bu naqshda ehtiyot bo'lishni eslatadi: ba'zi tizimlarda `WHERE` eski snapshot'dan o'qilishi mumkin va tekshiruv ishlamaydi. PostgreSQL da qator qulflanib, shart yangilangan versiyada qayta baholangani uchun ishlaydi.

### 4. Izolyatsiya darajasi va qayta urinish

REPEATABLE READ (23-dars) lost update'ni xato bilan to'xtatadi. Ikkinchi yangilovchi birinchisini kutadi, commit bo'lsa `ERROR: could not serialize access due to concurrent update` (SQLSTATE `40001`) oladi, chunki o'z snapshot'idan keyin o'zgargan qatorni yangilay olmaydi. Hujjat tavsiyasi: ilova tranzaksiyani abort qilib, butun tranzaksiyani boshidan qayta bajaradi. Ikkinchi urinishda u oldingi commit'ni snapshot'ida ko'radi va mantiqiy konflikt qolmaydi. SERIALIZABLE (24-dars) bundan ham ko'proq konfliktni aniqlaydi. DDIA ma'lumotiga ko'ra, bunday avtomatik aniqlash hamma bazada yo'q, shuning uchun uni boshqa tizimga ko'chirishda tekshiring.

Xulosa: to'rt yo'lning birinchi uchtasi izolyatsiya darajasini o'zgartirmaydi va READ COMMITTED da ishlaydi; to'rtinchisi darajani oshirib, qayta urinishni majburiy qiladi.

## Chuqurroq: qaysi naqsh qachon

| Naqsh | Qachon mos | Narxi |
|---|---|---|
| Atomik `UPDATE` | qiymat bazada hisoblanadi (hisoblagich, qoldiq) | cheklangan: murakkab mantiq sig'maydi |
| `FOR UPDATE` | konflikt tez-tez, ish qisqa, qayta urinish qimmat | qulf kutishi, deadlock xavfi, tranzaksiya ochiq turadi |
| `version` ustuni | konflikt kam, ish uzoq (forma, API orqali), tranzaksiyalar orasida o'tadi | konfliktda ilova qayta urinadi yoki foydalanuvchiga ko'rsatadi |
| RR / SERIALIZABLE | ko'p jadvalli mantiq, qo'lda tekshiruv murakkab | `40001` ni ushlash va qayta urinish majburiy |

Optimistik naqshning asosiy afzalligi: o'qish va yozish orasida qulf ushlanmaydi, shuning uchun u tranzaksiyalar chegarasidan o'tadi. Veb-formada foydalanuvchi qatorni o'qiydi (alohida tranzaksiya, tugagan), 10 daqiqa tahrirlaydi, keyin saqlaydi (boshqa tranzaksiya): orada qulfni ushlab bo'lmaydi. HTTP darajasida ham shu g'oya `ETag` va `If-Match` sarlavhalarida, konfliktda `412 Precondition Failed` bilan ishlatiladi.

### Version ustuni: nimani tanlash

Eng ravshan variant: butun son ustuni, har yozuvda `version + 1`. Muqobil: `updated_at` vaqt tamg'asi (ikki yozuv bir mikrosekundda tushsa, ajratib bo'lmaydi), yoki ilova tomonida hisoblangan kontent xeshi. Tuple'ning o'z `xmin` tizim ustuni ham har yangilanishda o'zgaradi, lekin u ichki implementatsiya detali. Laboratoriyada ko'ramiz: hatto qiymatni o'zgartirmaydigan `UPDATE` ham yangi versiya yaratadi va yangi `xmin` beradi. Tizimning o'z ustunini sxemadan tashqarida kalit sifatida ishlatmang: aniq `version` ustuni sodda va ko'chiriladigan.

`version` ni trigger yoki ilova bilan oshirish mumkin. Eng ishonchli: hamma yozuv yo'lida bitta qoida (`version = version + 1` har `UPDATE` da), shu sababli uni ORM yoki ma'lumotlar qatlamiga yig'ing. Ba'zi ORM'lar buni tayyor beradi (masalan Rails da `lock_version`, JPA da `@Version`).

## Misol: lost update va uning yechimi

Laboratoriyada bitta sessiya bor, shuning uchun ikki mijozning o'qishi va yozishini ketma-ket buyruqlar bilan modellashtiramiz: avval ikkalasi qiymatni o'qiydi (`seen` jadvaliga yoziladi), keyin ikkalasi o'qiganiga qo'shib yozadi. Bu ilova darajasidagi poyga: bazaga ikki alohida to'g'ri `UPDATE` keladi, xato bazada emas.

```pg run
create table acc (id int primary key, balance int not null);
insert into acc values (1, 100), (2, 100);
create table seen (client text primary key, balance int);

-- ikkala mijoz bir vaqtda o'qidi
insert into seen select 'A', balance from acc where id = 1;
insert into seen select 'B', balance from acc where id = 1;

-- ... va o'qiganiga qo'shib yozdi (read-modify-write)
update acc set balance = (select balance from seen where client = 'A') + 50 where id = 1;
update acc set balance = (select balance from seen where client = 'B') + 30 where id = 1;

-- atomik variant: qiymat bazada hisoblanadi
update acc set balance = balance + 50 where id = 2;
update acc set balance = balance + 30 where id = 2;

select id, balance from acc order by id;
```

```text
 id | balance
----+---------
 1  | 130
 2  | 180
(2 rows)
```

Birinchi qator (id 1): ikkalasi 100 ni o'qidi, A `150` yozdi, B esa `130` yozib A ning 50 ini yo'qotdi: natija 130. Ikkinchi qator (id 2): atomik `balance = balance + n` ikkalasini ham hisobga oldi: 100 + 50 + 30 = 180. Bu yerda ketma-ketlik bizning buyruqlar tartibida; real parallel holatda ikkinchi atomik `UPDATE` birinchi commit'ni kutadi, natija bir xil.

Ikkinchi tajriba: optimistik version tekshiruvi. Ikkala mijoz `version = 1` ni o'qidi (`seen`), A yozdi va yozuv o'tdi, B esa eski versiya bilan keldi.

```pg run
create table docs (id int primary key, body text not null, version int not null default 1);
insert into docs values (1, 'original');

create table seen (client text primary key, version int);
insert into seen select 'A', version from docs where id = 1;
insert into seen select 'B', version from docs where id = 1;

with u as (
  update docs set body = 'A edit', version = version + 1
  where id = 1 and version = (select version from seen where client = 'A')
  returning id, version
)
select 'A' as client, count(*) as rows_updated, max(version) as new_version from u;

with u as (
  update docs set body = 'B edit', version = version + 1
  where id = 1 and version = (select version from seen where client = 'B')
  returning id, version
)
select 'B' as client, count(*) as rows_updated, max(version) as new_version from u;

select id, body, version from docs;
```

```text
 client | rows_updated | new_version
--------+--------------+-------------
 A      | 1            | 2
(1 row)

 client | rows_updated | new_version
--------+--------------+-------------
 B      | 0            | NULL
(1 row)

 id | body   | version
----+--------+---------
 1  | A edit | 2
(1 row)
```

A: bitta qator o'zgardi, versiya 2 bo'ldi. B: 0 qator, chunki `version = 1` sharti endi mos kelmaydi. Qatordagi matn `A edit`: B jimgina uni ustidan yozmadi. Ilovada B shu paytda `rows_updated = 0` ni ko'rib konfliktni hal qiladi.

Uchinchi tajriba: `xmin` har yangilanishda o'zgaradi, hatto qiymat o'zgarmasa ham.

```pg run
create table t (id int primary key, v int);
insert into t values (1, 1);
create table x (step text, xmin_val xid);
insert into x select 'start', xmin from t where id = 1;
update t set v = 1 where id = 1;
insert into x select 'after update', xmin from t where id = 1;
select a.step as before, b.step as after, a.xmin_val::text <> b.xmin_val::text as changed
from x a, x b
where a.step = 'start' and b.step = 'after update';
```

```text
 before | after        | changed
--------+--------------+---------
 start  | after update | t
(1 row)
```

`v = 1` ni yana `1` ga yangilash ham yangi tuple versiyasini va yangi `xmin` ni berdi. Bu yangilanish MVCC'ning o'zagi (20-dars), va shu sababli `xmin` "qiymat o'zgardimi" savoliga emas, "qator qayta yozildimi" savoliga javob beradi. Sizga kerak bo'lgan ma'no uchun aniq `version` ustuni ishlating.

### Mashq: versiya tekshiruvi bilan yozish

Starter'da B ning `UPDATE`'ida tekshiruv yo'q va u A ning tahririni yo'qotadi. B ning `WHERE` ga o'qilgan versiyani qo'shing.

```pg run
create table docs (id int primary key, body text not null, version int not null default 1);
insert into docs values (1, 'original');

create table answer (client text, updated int);

-- A: o'qilgan versiya 1
with u as (
  update docs set body = 'A edit', version = version + 1
  where id = 1 and version = 1
  returning 1
)
insert into answer select 'A', count(*) from u;

-- B: ham versiya 1 ni o'qigan, lekin tekshiruv yo'q
with u as (
  update docs set body = 'B edit', version = version + 1
  where id = 1
  returning 1
)
insert into answer select 'B', count(*) from u;

select * from answer order by client;
select id, body, version from docs;
```

```pg test
select 'A ning yozuvi o''tdi (updated = 1)' as test,
       (select updated from answer where client = 'A') = 1 as ok;
select 'B ning yozuvi o''tmadi (updated = 0)' as test,
       (select updated from answer where client = 'B') = 0 as ok;
select 'docs da A ning tahriri saqlangan' as test,
       (select body from docs where id = 1) = 'A edit' as ok;
select 'versiya 2' as test,
       (select version from docs where id = 1) = 2 as ok;
```

## Qachon qo'llamaslik kerak

- Atomik `UPDATE` yetarli joyda version ustuni qo'shmang. Hisoblagich, qoldiq, zaxira sonini `x = x + n` bilan yangilash eng sodda va qulfsiz.
- Konflikt tez-tez bo'lsa optimistik naqsh yomon: ko'p urinishlar bekor ketadi va qayta urinishlar to'lqini paydo bo'ladi. Issiq qator (hammaga umumiy hisoblagich, navbat boshi) uchun atomik `UPDATE` yoki qisqa `FOR UPDATE`, navbat uchun esa `SKIP LOCKED` (71-dars).
- `version` ni oshirmaydigan yozuv yo'li qolsa, tekshiruv teshik bo'ladi. Qo'lda SQL, import, boshqa servis `version` ga tegmasa, optimistik himoya jimgina buziladi. Hamma yozuv bitta qatlamdan o'tsin yoki trigger ishlating.
- Rows affected ni tekshirmasdan optimistik yozuv ma'nosiz. 0 qator xato bermaydi, tekshirmasangiz konflikt yutiladi.
- `FOR UPDATE` ni foydalanuvchi o'ylash vaqtida ushlamang. Tranzaksiya ochiq qoladi (28-dars), qulflar va vakuum to'xtaydi.
- Yagona qator emas, bir nechta qator bo'yicha invariant (masalan, "kamida bitta navbatchi shifokor") bo'lsa, version ustuni yetmaydi: bu write skew (21-dars) va uni SERIALIZABLE yoki bog'liq qatorlarni qulflash bilan hal qilish mumkin.

## Production'da

- Rows affected ni doim tekshiring. Node.js da `pg` kutubxonasi `result.rowCount` beradi: `if (result.rowCount === 0) throw new ConflictError()`. HTTP API da konflikt `409 Conflict` yoki `412 Precondition Failed` bilan javob bersin va mijoz yangi versiyani oladi.
- `UPDATE ... RETURNING version` bilan yangi versiyani mijozga qaytaring: keyingi tahrir shu versiya bilan boshlanadi, qo'shimcha o'qish kerak emas.
- REPEATABLE READ yoki SERIALIZABLE ishlatsangiz, `40001` ni ushlab butun tranzaksiyani qayta bajaring. Qayta urinishda yangi tranzaksiya yangi snapshot oladi. Urinishlar soniga chegara va qisqa tasodifiy kechikish qo'ying, deadlock `40P01` uchun ham xuddi shunday (67-dars).
- `INSERT ... ON CONFLICT DO UPDATE ... WHERE` bilan upsert'da ham versiya tekshirish mumkin. Shartni `DO UPDATE` ning `WHERE` qismiga qo'ying, mos kelmasa qator o'zgarmaydi va rows affected 0.
- Yangilanishlar log'ini yuritish kerak bo'lsa (kim nimani qachon), `version` bilan birga `updated_by` va tarix jadvalini saqlang: optimistik konflikt paytida foydalanuvchiga "sizdan oldin X o'zgartirgan" deb ko'rsata olasiz.
- Ko'p qatorli va bir nechta jadvalli yozuvlarda lost update ni qo'lda yopmang, avval izolyatsiya darajasini tanlang (23-24 darslar). Qo'lda tekshiruv faqat yagona qator uchun ishonchli.
- Qayta urinish idempotent bo'lsin: tranzaksiya tashqi ta'sir (xat yuborish, to'lov) qilsa, qayta bajarilganda ikki marta ta'sir qilmasligi kerak.

## Xulosa

- Lost update: ikki tranzaksiya bir qiymatni o'qib, hisoblab, yozadi va ikkinchi yozuv birinchisini jimgina ustidan yozadi. Muammo `SELECT` va `UPDATE` orasidagi bo'shliqda.
- Eng oddiy yechim: atomik `UPDATE ... SET x = x + n`. Read Committed da ikkinchi yangilovchi kutadi va yangilangan qiymatdan davom etadi.
- Pessimistic locking: `SELECT ... FOR UPDATE` konfliktni oldindan to'sadi, lekin qulf tranzaksiya oxirigacha ushlanadi, shuning uchun qisqa va tartibli bo'lishi kerak.
- Optimistic concurrency: `version` ustuni va `WHERE version = $3`. Rows affected 0 bo'lsa konflikt: ilova qayta o'qiydi va hal qiladi. Read Committed da WHERE qayta baholanishi bu tekshiruvni parallel holatda ham xavfsiz qiladi.
- REPEATABLE READ va SERIALIZABLE lost update ni `40001` xatosi bilan to'xtatadi, ilova butun tranzaksiyani qayta bajarishi kerak.
- Tanlov: hisoblagich uchun atomik yozuv, qisqa kritik bo'lak va tez-tez konflikt uchun `FOR UPDATE`, uzoq o'qish-tahrir-saqlash uchun `version`, murakkab ko'p qatorli mantiq uchun yuqori izolyatsiya va qayta urinish.
