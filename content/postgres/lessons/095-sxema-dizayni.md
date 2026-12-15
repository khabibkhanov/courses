---
n: 95
slug: sxema-dizayni
title: "Sxema dizayni ichki tuzilish nuqtai nazaridan: turlar, bigint va UUIDv7"
summary: "Ustun turi diskdagi hajm, indeks kengligi va sahifaga sig'adigan tuple soni demak. int, bigint, uuid va timestamptz hajmlari (pg_column_size), int4 to'lib ketishi va uni keyin bigint ga o'tkazish narxi. UUID tanlovi: RFC 9562 bo'yicha v4 butunlay tasodifiy, v7 esa 48 bitli millisekund vaqt bilan boshlanadi. PostgreSQL 19 da uuidv4() va uuidv7() ichki funksiya. Laboratoriyada 30 000 qatorda v4 indeksi 71% to'lgan 146 ta leaf sahifa, v7 esa 90% to'lgan 115 ta; correlation 0.00 va 1.00. Qaysi kalitni qachon tanlash, vaqt belgisi sizib chiqishi trade-off'i."
duration: 55
sources:
  - id: pg-uuid
    note: "UUID Type va UUID Functions: uuid 128 bit, PostgreSQL uuidv4() va uuidv7() ni ichki taqdim etadi (gen_random_uuid() uuidv4 bilan bir xil), uuidv7 ixtiyoriy interval shift qabul qiladi, uuid_extract_timestamp (v1 va v7 uchun) va uuid_extract_version"
  - id: rfc9562
    note: "RFC 9562: UUID versiyalari; v4 tasodifiy, v7 Unix millisekund vaqtidan (48 bit) boshlanadi va vaqt bo'yicha tartiblanadi. Maydonlar bo'linishi (rand_a, rand_b) tafsilotlari RFC matnidan to'liq tekshirilmadi: darsda faqat vaqt prefiksi va tartiblanish xususiyati ishlatilgan"
  - id: pg-page
    note: "Database Page Layout: sahifa 8 KB, tuple va line pointer'lar sahifaga sig'adi; ustun kengligi sahifadagi qatorlar sonini belgilaydi"
quiz:
  - q: "Katta jadvalda PRIMARY KEY uuid default gen_random_uuid() (v4). Insert tezligi jadval o'sgani sari pasayadi. Mexanizm qaysi?"
    options:
      - "UUID 16 bayt bo'lgani uchun har insert 16 baravar sekin"
      - "PostgreSQL uuid ni matn sifatida saqlaydi va har insertda satr taqqoslaydi"
      - "Har yangi kalit B-tree'ning tasodifiy leaf sahifasiga tushadi: butun indeks ish to'plamiga kiradi, sahifa bo'linishlari ko'payadi, checkpoint'dan keyin ko'p sahifaga full page image yoziladi (WAL o'sadi)"
      - "uuid ustunlari uchun autovacuum ishlamaydi"
    answer: 2
    explain: "Tasodifiy kalit indeksning har joyiga yoziladi: kesh yetishmasa har insert disk o'qishi, ko'p sahifa iflos bo'ladi va checkpoint'dan keyin birinchi o'zgarishda to'liq sahifa WAL'ga yoziladi (74-dars). Monoton kalit esa doim eng o'ng sahifaga tushadi: bir necha 'issiq' sahifa yetarli. 16 baytning o'zi asosiy sabab emas."
  - q: "uuidv7() ning uuidv4() dan asosiy farqi indeks nuqtai nazaridan nima?"
    options:
      - "Boshidagi 48 bit Unix millisekund vaqt: vaqt bo'yicha o'suvchi tartib, yangi kalitlar indeksning o'ng chetiga tushadi. Narxi: ID ichida yaratilish vaqti bor (uuid_extract_timestamp)"
      - "uuidv7 bigint kabi 8 bayt joy egallaydi"
      - "uuidv7 hech qachon takrorlanmasligi matematik isbotlangan"
      - "uuidv7 faqat bitta serverda ishlaydi"
    answer: 0
    explain: "RFC 9562 bo'yicha v7 vaqt prefiksiga ega, PostgreSQL hujjati vaqt millisekund aniqlikda va sub-millisekund qismi bilan hisoblanishini aytadi. Hajmi baribir 16 bayt (laboratoriyada pg_column_size 16). Yagonalik ehtimoliy, isbotlangan emas; ID da vaqt ko'rinishi esa maxfiylik trade-off'i."
  - q: "orders jadvalida id int GENERATED ALWAYS AS IDENTITY. Hisoblagich 2147483647 ga yetdi. Nima bo'ladi va nima qilish kerak edi?"
    options:
      - "Hisoblagich nolga qaytadi va eski qatorlarni ustiga yozadi"
      - "PostgreSQL ustunni avtomatik bigint ga kengaytiradi"
      - "Faqat sequence to'xtaydi, jadvalga oddiy INSERT lar ishlaydi"
      - "Keyingi INSERT xato bilan to'xtaydi (integer yoki sequence chegarasi); tur o'zgartirish butun jadvalni qayta yozadi va qulf talab qiladi (70-dars), shuning uchun bigint ni boshidan tanlash arzonroq"
    answer: 3
    explain: "int 4 bayt va chegarasi 2147483647 (laboratoriyada integer out of range). Avtomatik kengayish yo'q. ALTER COLUMN TYPE bigint odatda butun jadvalni qayta yozadi; ommaviy jadvalda bu bo'laklab, yangi ustun bilan, ehtiyotkorlik bilan qilinadi. bigint ustuni 8 bayt, farq esa indeks va tuple'da sezilarli emas, ko'p jadvalda yo'q darajada."
  - q: "pg_stats da id ustuni uchun correlation: uuidv7 jadvalida 1.00, uuidv4 jadvalida 0.00. Bu nimani bildiradi?"
    options:
      - "v4 jadvali buzilgan va REINDEX kerak"
      - "Ustun qiymatlari tartibi jadval qatorlarining jismoniy tartibi bilan qanchalik mos: v7 da id o'sishi bilan yangi qatorlar jadval oxiriga yoziladi, v4 da bog'liqlik yo'q. Bu diapazon so'rovlari, BRIN va keshdagi lokallikka ta'sir qiladi (16, 46-darslar)"
      - "v7 ustunida takroriy qiymatlar yo'q degani"
      - "v4 da indeks ishlatilmaydi"
    answer: 1
    explain: "correlation qiymatlar tartibi va jismoniy tartib orasidagi statistik bog'liqlik (-1 dan 1 gacha). Vaqt bo'yicha o'suvchi kalit append-only jadvalda 1 ga yaqin: yaqin vaqtdagi qatorlar yaqin sahifalarda. Bu indeks yaroqsizligi yoki takrorlanish haqida emas."
  - q: "Jamoa uuid o'rniga ID'ni text (36 belgi) sifatida saqlayapti. Asosiy kamchilik?"
    options:
      - "Hech qanday: ikkalasi bir xil joy egallaydi"
      - "text indekslanmaydi"
      - "UUID text sifatida katta/kichik harf farqiga sezgir bo'lib qoladi, shundan boshqa kamchilik yo'q"
      - "Qiymat 16 bayt o'rniga 36 belgi (plus varlena sarlavha) egallaydi: har tuple, indeks kaliti va FK ustuni kattalashadi, taqqoslash sekinroq; uuid turi ham tekshiruv va tartibni beradi"
    answer: 3
    explain: "uuid turi 16 bayt (laboratoriyada 16), 36 belgili matn esa bir necha baravar katta (qisqa matn sarlavhasi bilan). Kalit hamma FK va indekslarga ko'chadi, shuning uchun farq ko'payadi. uuid kiritishda formatni ham tekshiradi."
  - q: "Ommaviy URL'larda UUIDv7 ishlatish kerakmi? Qaysi ogohlantirish to'g'ri?"
    options:
      - "v7 ID'ning boshida yaratilish vaqti bor (uuid_extract_timestamp uni oladi): bu maxfiy bo'lsa (masalan, ro'yxatdan o'tish vaqti), ommaviy ID uchun v4 yoki alohida tasodifiy token ishlating; v7 ni autentifikatsiya sirri sifatida ishlatmang"
      - "v7 ID'ni taxmin qilib bo'lmaydi, shuning uchun u autentifikatsiya tokeni bo'la oladi"
      - "v7 ommaviy URL'da ishlamaydi"
      - "v7 faqat bitta jadvalda ishlatiladi"
    answer: 0
    explain: "uuid_extract_timestamp v7 dan vaqtni qaytaradi, shuning uchun ID yaratilish vaqtini fosh qiladi. Qolgan bitlar tasodifiy (va sub-millisekund qism), lekin ID sir sifatida mo'ljallanmagan. Ichki PK uchun v7, tashqi ko'rinadigan maxfiy token uchun alohida tasodifiy qiymat - keng tarqalgan ajratish."
task:
  title: "Hodisalar jadvali uchun vaqt tartibidagi UUID"
  prompt: |
    `device_events` jadvali `id uuid` PRIMARY KEY, `seq bigint` (identity, qo'shilish tartibi) va `payload` ustunlariga ega. Boshlang'ich jadval id ni `gen_random_uuid()` (v4) bilan to'ldiradi, shuning uchun id tartibi qo'shilish tartibiga mos kelmaydi va indeks sahifalari tasodifiy to'ladi.

    Jadvalni shunday o'zgartiring: yangi qatorlar id ni PostgreSQL'ning vaqt tartibidagi UUID (versiya 7) funksiyasi bilan olsin. Ustun turi, PRIMARY KEY va `seq` o'zgarmasin. Tekshiruv jadvalga 1000 qator qo'shadi va id lar versiyasini hamda id tartibi `seq` tartibiga mosligini tekshiradi.
  lang: sql
  starter: |
    create table device_events (
      id uuid primary key default gen_random_uuid(),
      seq bigint generated always as identity,
      payload text not null default 'x'
    );

    select pg_get_expr(d.adbin, d.adrelid) as id_default
    from pg_attrdef d
    join pg_attribute a on a.attrelid = d.adrelid and a.attnum = d.adnum
    where d.adrelid = 'device_events'::regclass and a.attname = 'id';
  solution: |
    create table device_events (
      id uuid primary key default uuidv7(),
      seq bigint generated always as identity,
      payload text not null default 'x'
    );

    select pg_get_expr(d.adbin, d.adrelid) as id_default
    from pg_attrdef d
    join pg_attribute a on a.attrelid = d.adrelid and a.attnum = d.adnum
    where d.adrelid = 'device_events'::regclass and a.attname = 'id';
  solutionNotes: |
    - `DEFAULT uuidv7()` (yoki mavjud jadvalda `ALTER TABLE ... ALTER COLUMN id SET DEFAULT uuidv7()`) yangi qatorlar uchun vaqt prefiksli UUID beradi. Eski qatorlar o'zgarmaydi: ularning id si v4 bo'lib qoladi.
    - Bitta sessiyada ketma-ket chaqirilgan `uuidv7()` qiymatlari o'sib boradi (laboratoriyada `uuidv7() < uuidv7()` true), shuning uchun id tartibi `seq` tartibiga mos keladi.
    - `uuid_extract_version(id)` natijasi 7 bo'lishi kerak: v4 da 4.
    - Bu faqat default'ni o'zgartiradi, ustun turi va PRIMARY KEY o'sha: ilova kodi o'zgarmaydi. Ko'p instansiyali tizimda tartib faqat soat sinxronligi doirasida taxminiy (millisekund aniqligi, soatlar farqi).
  checklist:
    - "id ustuni uuid va PRIMARY KEY bo'lib qolgan"
    - "id default'i uuidv7()"
    - "yangi qatorlarning uuid versiyasi 7"
    - "id tartibi qo'shilish tartibi (seq) bilan mos"
---

## Muammo

Servis ikki yildan keyin `integer out of range` xatosi bilan yozishni to'xtatdi: identity `int` ustunining chegarasi 2147483647 ga yetgan. Boshqa jamoada mikroservislar orasida ID'lar to'qnashmasligi uchun hamma jadvalning PRIMARY KEY'i `uuid` (v4), va jadval 100 million qatordan oshgach INSERT sekinlashdi, `shared_buffers` yetishmay qoldi, WAL hajmi checkpoint'dan keyin sakradi. Ikkala holat ham sxema dizaynining natijasi: tur va kalit tanlovi diskdagi hajmga, indeks shakliga va keshdagi ish to'plamiga aylanadi.

Bu dars sxemani ichki tuzilish nuqtai nazaridan ko'radi. 8-10-darslar sahifa va alignment'ni berdi (hajm), 37-38-darslar B-tree'ni (split), 74-dars full page image'ni. Endi ularni kalit tanlashga qo'llaymiz: `int` yoki `bigint`, `uuid` v4 yoki v7.

## Asosiy g'oya

### Tur kengligi nimani beradi

Ustun turining kengligi uch joyda ko'payadi: tuple ichida, har indeks yozuvida va har foreign key ustunida. Kalit ustun odatda shu uchalasida ham bor. Laboratoriya natijasi (`pg_column_size`): `smallint` 2, `int` 4, `bigint` 8, `timestamptz` 8, `boolean` 1, `uuid` 16 bayt. Kichik farq millionlab qatorda katta farq: 8 baytlik kalit o'rniga 16 baytli kalit har yozuvda yana 8 bayt, ya'ni sahifaga kamroq yozuv sig'adi, indeks chuqurroq va kattaroq bo'ladi.

`int` va `bigint` qarori bir tomonlama. `int` ning chegarasi 2147483647: undan keyin `INSERT` xato beradi (laboratoriyada `integer out of range`). Turni keyin o'zgartirish `ALTER COLUMN ... TYPE bigint` ko'p holatda butun jadvalni qayta yozadi va kuchli qulf oladi (70-dars). Shu sababli oddiy qoida: ko'p o'sishi mumkin bo'lgan jadvalning surrogat kaliti uchun `bigint` yoki UUID. Sizning kamdan-kam o'zgaradigan lug'at jadvalingiz uchun `int` yetarli.

### UUID: v4 va v7

UUID 128 bit. RFC 9562 sakkiz versiyani tavsiflaydi; PostgreSQL ikkitasini ichki funksiya sifatida beradi: `uuidv4()` (`gen_random_uuid()` bilan bir xil, butunlay tasodifiy) va `uuidv7()`. Hujjatga ko'ra `uuidv7` vaqtni Unix millisekund aniqligida, qo'shimcha sub-millisekund qismi va tasodifiy bitlar bilan hisoblaydi; ixtiyoriy `interval` argumenti vaqtni siljitadi. RFC bo'yicha v7 ning boshidagi 48 bit Unix millisekund vaqt: shuning uchun qiymatlar yaratilish vaqti bo'yicha tartiblanadi.

`uuid_extract_version()` versiyani, `uuid_extract_timestamp()` esa v1 va v7 dan vaqtni oladi (boshqa versiyalarda NULL). Bu ikki tomonli: tartib foyda, ID dan yaratilish vaqti ko'rinishi esa maxfiylik narxi.

```mermaid
flowchart LR
    subgraph v4["UUIDv4: tasodifiy kalit"]
        A1["yangi kalit"] --> L1["tasodifiy leaf sahifa"]
        A1 --> L2["boshqa tasodifiy sahifa"]
    end
    subgraph v7["UUIDv7: vaqt prefiksi"]
        B1["yangi kalit"] --> R["eng o'ng leaf sahifa"]
    end
```

## Chuqurroq: nega tasodifiy kalit indeksni qimmatlashtiradi

B-tree'da yangi kalit o'z tartibli joyiga yoziladi. Tasodifiy kalit indeksning har qismiga tushadi, shuning uchun:

- **Ish to'plami.** Indeksning hamma leaf sahifalari "issiq": agar indeks `shared_buffers` ga sig'masa, har insert tasodifiy disk o'qishi. Monoton kalitda bir necha o'ng sahifa yetadi.
- **Bo'linish.** To'lgan sahifaga tasodifiy kalit tushganda sahifa bo'linadi (38-dars), natijada sahifalar bo'linishdan keyin yarim bo'sh qoladi. Tasodifiy kiritishda B-tree sahifalari o'rtacha 70% atrofida to'ladi; o'sib boruvchi kalitda esa rightmost bo'linish sahifani to'ldirib qoldiradi (laboratoriyada 90%).
- **WAL.** Checkpoint'dan keyin sahifaga birinchi o'zgartirishda to'liq sahifa nusxasi WAL'ga yoziladi (74-dars). Tasodifiy kalit juda ko'p turli sahifani tegib, ko'p full page image hosil qiladi; o'ng chetdagi kalit esa kam sahifani qayta-qayta o'zgartiradi.
- **Jismoniy tartib.** `pg_stats.correlation` ustun qiymatlari va qatorlar jismoniy tartibi bog'liqligini ko'rsatadi: v7 append-only jadvalda 1 ga yaqin, v4 da 0 (16-dars). Bu vaqt diapazoni so'rovlarida qo'shni sahifalarni o'qishga yordam beradi va BRIN kabi indekslarni mumkin qiladi (46-dars).

v7 ham ideal emas. Millisekundga ko'p qator tushsa, ularning tartibi sub-millisekund qismiga va tasodifga tayanadi; bir nechta server (soat farqi) o'rtasida tartib faqat taxminiy. Ichki kalit tashqi qiymat sifatida ko'rinsa, vaqt sizib chiqadi. Ko'p tur uchun qisqa jadval:

| Kalit | Hajm | Tartib | Tashqarida | Qachon |
|---|---|---|---|---|
| `int` identity | 4 | o'sadi | oson taxmin qilinadi | kichik, chegaralangan jadval |
| `bigint` identity | 8 | o'sadi | oson taxmin qilinadi | odatiy PK, bir serverli tizim |
| `uuid` v7 | 16 | vaqt bo'yicha | vaqt ko'rinadi | taqsimlangan generatsiya, tartib kerak |
| `uuid` v4 | 16 | tasodifiy | vaqt ko'rinmaydi | tashqi token, kichik jadval |

### Boshqa tur qarorlari

Kalitdan tashqari ham bir necha qaror hajm va xatti-harakatga ta'sir qiladi:

- Vaqt uchun `timestamptz`: `timestamp` bilan bir xil 8 bayt, lekin vaqt zonasini to'g'ri qayta ishlaydi. Zonasiz turni faqat hamma joyda zona ma'nosiz bo'lgan holda ishlating.
- Pul va aniq hisob uchun `numeric`: o'zgaruvchan uzunlik, laboratoriyada kichik qiymat 12 bayt (12345.67). `float8` taxminiy hisob va yig'indida xato to'playdi.
- Matn uchun `text`: PostgreSQL'da `varchar(n)` ga nisbatan ishlash farqi yo'q, `n` faqat cheklov. Qat'iy uzunlik kerak bo'lsa `CHECK` ishlating.
- `boolean` 1 bayt, lekin alignment sababli qo'shni ustunlar bilan padding hosil qilishi mumkin: ustunlar tartibi (10-dars) qator hajmini o'zgartiradi. Katta jadvalda keng ustunlarni (8 bayt) boshiga, kichiklarini oxiriga qo'ying.
- Cheklangan qiymatlar to'plami uchun alohida lug'at jadvali (`smallint` kalit) yoki `CHECK` yetarli: enum qiymatlarini keyin olib tashlab bo'lmaydi.

### int dan bigint ga ko'chish

Chegaraga yetgan jadvalda "bir buyruq bilan o'tkazish" xavfli: `ALTER TABLE ... ALTER COLUMN id TYPE bigint` odatda jadvalni qayta yozadi va ACCESS EXCLUSIVE qulfni ushlab turadi (65, 70-darslar). Odatdagi xavfsiz yo'l: yangi `bigint` ustun qo'shish, trigger bilan yangi qatorlarni to'ldirish, eski qatorlarni bo'laklarga ajratib ko'chirish (batch), indeksni `CREATE INDEX CONCURRENTLY` bilan qurish, keyin ustunlarni qisqa tranzaksiyada almashtirish. Bu ish haftalarga cho'zilishi mumkin va foreign key ustunlarini ham o'z ichiga oladi, shuning uchun chegaradan ancha oldin boshlanadi.

## Misol: laboratoriyada hajm va sahifa zichligi

Avval o'lchamlar va UUID funksiyalari.

```pg run
select pg_column_size(1::smallint) as smallint, pg_column_size(1::int) as int, pg_column_size(1::bigint) as bigint,
       pg_column_size(now()) as timestamptz, pg_column_size(true) as boolean, pg_column_size(uuidv7()) as uuid;

select uuid_extract_version(uuidv4()) as v4, uuid_extract_version(uuidv7()) as v7,
       uuid_extract_timestamp(uuidv7()) is not null as v7_has_timestamp,
       uuid_extract_timestamp(uuidv4()) is null as v4_has_no_timestamp;

select uuidv7() < uuidv7() as ordered_in_session,
       uuid_extract_timestamp(uuidv7(interval '1 day')) > uuid_extract_timestamp(uuidv7()) as shifted_later;

select ('2147483647'::int + 1) as overflow;
select ('2147483647'::bigint + 1) as no_overflow;
```

```text
 smallint | int | bigint | timestamptz | boolean | uuid
----------+-----+--------+-------------+---------+------
 2        | 4   | 8      | 8           | 1       | 16
(1 row)

 v4 | v7 | v7_has_timestamp | v4_has_no_timestamp
----+----+------------------+---------------------
 4  | 7  | t                | t
(1 row)

 ordered_in_session | shifted_later
--------------------+---------------
 t                  | t
(1 row)

ERROR: integer out of range

 no_overflow
-------------
 2147483648
(1 row)
```

Birinchi jadval turlar kengligini beradi. `uuid_extract_version` v4 uchun 4, v7 uchun 7, vaqt faqat v7 dan olinadi. Bir sessiyada `uuidv7() < uuidv7()` true: ketma-ket generatsiya o'sadi; `interval '1 day'` siljitish vaqtni oldinga suradi. Oxirgi ikki so'rov: `int` 2147483647 ga 1 qo'shilganda `integer out of range`, `bigint` da esa 2147483648.

Endi asosiy tajriba: uch jadval, 30 000 qatordan. v4 qiymatlari `md5(g::text)::uuid` bilan olinadi: bu tasodifiy ko'rinadigan, lekin har safar bir xil tartib beradi (natija takrorlanadi), v7 esa `uuidv7()`.

```pg run
create extension pageinspect;
create table t_v4 (id uuid primary key, n int);
create table t_v7 (id uuid primary key, n int);
create table t_big (id bigint primary key, n int);
insert into t_v4 select md5(g::text)::uuid, g from generate_series(1, 30000) g;
insert into t_v7 select uuidv7(), g from generate_series(1, 30000) g;
insert into t_big select g, g from generate_series(1, 30000) g;
analyze t_v4;
analyze t_v7;
analyze t_big;

select tablename, round(correlation::numeric, 2) as correlation
from pg_stats where attname = 'id' order by tablename;

select c.relname, pg_relation_size(c.oid) / 8192 as pages
from pg_class c where relname in ('t_v4_pkey', 't_v7_pkey', 't_big_pkey') order by 1;

select 't_v4_pkey' as idx, count(*) as leaf_pages, round(avg(100.0 * (8192 - free_size) / 8192)) as avg_fill_pct
from generate_series(1, 200) g, lateral bt_page_stats('t_v4_pkey', g) s
where s.type = 'l' and g < (select pg_relation_size('t_v4_pkey') / 8192)
union all
select 't_v7_pkey', count(*), round(avg(100.0 * (8192 - free_size) / 8192))
from generate_series(1, 200) g, lateral bt_page_stats('t_v7_pkey', g) s
where s.type = 'l' and g < (select pg_relation_size('t_v7_pkey') / 8192);
```

```text
 tablename | correlation
-----------+-------------
 t_big     | 1.00
 t_v4      | 0.00
 t_v7      | 1.00
(3 rows)

 relname    | pages
------------+-------
 t_big_pkey | 84
 t_v4_pkey  | 148
 t_v7_pkey  | 117
(3 rows)

 idx       | leaf_pages | avg_fill_pct
-----------+------------+--------------
 t_v4_pkey | 146        | 71
 t_v7_pkey | 115        | 90
(2 rows)
```

`correlation`: `t_big` va `t_v7` 1.00, `t_v4` 0.00 (qiymat tartibi qo'shilish tartibiga umuman bog'liq emas). Indeks hajmi sahifalarda: `bigint` kaliti 84, `uuid` v7 117 (kalit 8 bayt keng, farq shundan), `uuid` v4 148. Shu 30 000 qatorda v4 v7 dan 31 sahifa ortiq, `bt_page_stats` buni tushuntiradi: v4 da leaf sahifalar o'rtacha 71% to'lgan (146 ta leaf), v7 da 90% (115 ta leaf): tasodifiy bo'linishlar sahifalarni yarim bo'sh qoldirgan. `free_size` ustuni sahifadagi bo'sh joyni baytlarda beradi. Kichik jadvalda farq ikki marta emas, lekin yuz millionlab qatorda ish to'plami va WAL farqi hal qiluvchi bo'ladi. PGlite'da vaqtni o'lchamadik: sahifalar soni deterministik, tezlik esa emas.

### Mashq: hodisalar jadvali uchun vaqt tartibidagi UUID

Starter jadvali id ni v4 bilan to'ldiradi. Default'ni PostgreSQL'ning v7 funksiyasiga almashtiring.

```pg run
create table device_events (
  id uuid primary key default gen_random_uuid(),
  seq bigint generated always as identity,
  payload text not null default 'x'
);

select pg_get_expr(d.adbin, d.adrelid) as id_default
from pg_attrdef d
join pg_attribute a on a.attrelid = d.adrelid and a.attnum = d.adnum
where d.adrelid = 'device_events'::regclass and a.attname = 'id';
```

```pg test
select 'id ustuni uuid turida' as test,
       (select format_type(atttypid, atttypmod) from pg_attribute
        where attrelid = 'device_events'::regclass and attname = 'id') = 'uuid' as ok;
select 'id PRIMARY KEY' as test,
       exists (select 1 from pg_index where indrelid = 'device_events'::regclass and indisprimary) as ok;
insert into device_events (payload) select 'x' from generate_series(1, 1000);
select 'hamma id versiya 7' as test,
       (select count(*) from device_events where uuid_extract_version(id) = 7) = 1000 as ok;
select 'id tartibi seq tartibiga mos' as test,
       (select array_agg(seq order by id) = array_agg(seq order by seq) from device_events) as ok;
select 'default uuidv7' as test,
       (select pg_get_expr(d.adbin, d.adrelid) from pg_attrdef d
        join pg_attribute a on a.attrelid = d.adrelid and a.attnum = d.adnum
        where d.adrelid = 'device_events'::regclass and a.attname = 'id') like '%uuidv7%' as ok;
```

## Qachon qo'llamaslik kerak

- Hamma jadvalga UUID qo'ymang. Kichik, bir serverli jadvalda `bigint` identity arzonroq (8 va 16 bayt) va tartibli. UUID taqsimlangan generatsiya, tashqi ko'rinadigan ID yoki shard'lar orasida birlashtirish kerak bo'lganda asosli.
- v7 ni maxfiy token sifatida ishlatmang. Boshidagi vaqt `uuid_extract_timestamp` bilan olinadi; qolgan tasodifiy bitlar autentifikatsiya sirri uchun mo'ljallanmagan. Ommaviy ID uchun alohida tasodifiy qiymat yoki v4 saqlang.
- v4 ni zararli deb hisoblamang. Kichik jadvalda yoki indeks to'liq keshga sig'adigan hajmda farq sezilmaydi; muammo jadval va indeks keshdan katta bo'lganda boshlanadi. Avval o'lchang (bt_page_stats, pg_stat_io).
- Mavjud jadvalning kalitini ko'chirishga shoshilmang. Default'ni `SET DEFAULT uuidv7()` bilan almashtirish eski qatorlarga tegmaydi, lekin PK turini o'zgartirish yoki qayta kalitlash FK'lar bilan murakkab, qulf va qayta yozish talab qiladi (70-dars).
- Tartibli UUID soatga bog'liq. Ko'p serverda soat orqada bo'lsa, qiymatlar yangi o'rinlarga kirib qoladi: kuchli tartib kafolati yo'q, faqat lokallik yaxshilanishi.
- uuid o'rniga `text` ishlatmang: 36 belgi va varlena sarlavha 16 baytdan ancha katta, har FK va indeksda takrorlanadi.

## Production'da

- Yangi jadval uchun kalit qarorini yozib qo'ying: `bigint` identity, yoki `uuid` v7 default, yoki ikkalasi (ichki `bigint` PK, tashqi `uuid` token). Qarorni keyin o'zgartirish qimmat.
- `int` identity kolonkalarining zaxirasini kuzating: `last_value` ni `2147483647` bilan solishtiring (`pg_sequences` view'i). Yetishdan oldin bigint'ga o'tkazishni rejalang.
- Indeks hajmi va zichligini kuzating: `pg_relation_size`, `pgstattuple` yoki `bt_page_stats` (`avg_leaf_density`). Tasodifiy kalitli indeks tez o'sib, bloat ko'rsatsa, `REINDEX CONCURRENTLY` (47-dars) tuzatadi, lekin sababni (kalit tartibi) yo'qotmaydi.
- WAL: `pg_stat_wal.wal_fpi` ni checkpoint'dan keyingi ko'tarilish bilan kuzating (91, 74-darslar).
- uuid ni string emas, `uuid` turida saqlang va API'da aniq formatda bering. Generatsiyani ilovada qilsangiz ham (masalan, v7 kutubxonasi), tartib va soat sinxronligini kuzating.

## Xulosa

- Ustun kengligi tuple, indeks va FK ustunlarida ko'payadi: `int` 4, `bigint` 8, `uuid` 16 bayt.
- `int` 2147483647 da to'xtaydi, turni keyin o'zgartirish jadvalni qayta yozadi: ko'p o'sadigan jadvalda boshidan `bigint`.
- PostgreSQL 19 da `uuidv4()` va `uuidv7()` ichki funksiya; v7 boshidagi 48 bit vaqt tufayli o'sib boruvchi, v4 butunlay tasodifiy.
- Tasodifiy kalit indeksning hamma sahifasini issiq qiladi, sahifalarni o'rtacha 71% to'ldiradi va ko'p full page image keltiradi; v7 o'ng chetga yozadi (laboratoriyada 90% to'lish, correlation 1.00).
- v7 ID ichida yaratilish vaqti bor: ommaviy maxfiy token sifatida emas, ichki PK sifatida ishlating.
- Keyingi dars: rollar, privilegiyalar va Row-Level Security.
