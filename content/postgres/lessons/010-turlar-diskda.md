---
n: 10
slug: turlar-diskda
title: "Ma'lumot turlari diskda: alignment, padding va ustunlar tartibi"
summary: "Har tur diskda aniq bayt hajmi (typlen) va alignment talabi (typalign: c, s, i, d) bilan saqlanadi. Qiymat o'z alignment chegarasidan boshlanishi uchun oldidan padding qo'yiladi, shu sababli ustunlar tartibi qator hajmiga ta'sir qiladi: boolean, bigint, boolean, bigint tartibi bigint, bigint, boolean, boolean dan ancha katta. Varlena turlarida 1 baytli qisqa header (126 baytgacha) va 4 baytli header, char(n) va numeric hajmi, tuple oxiridagi MAXALIGN, ustunlarni qayta tartiblash yo'li. Hammasi pg_type, pg_attribute, pageinspect va pg_column_size bilan o'lchanadi."
duration: 55
sources:
  - id: pg-page
    note: "Storage bo'limi 'Table Row Layout': ma'lumot t_hoff dan boshlanishi, ustun joylashuvini aniqlash uchun pg_attribute dagi attlen va attalign kerakligi, faqat fixed-width ustunli va NULL'siz tuple'dagina ustunga to'g'ridan-to'g'ri murojaat mumkinligi, varlena (attlen = -1) umumiy header tuzilmasi"
  - id: pg-catalogs
    note: "Katalog hujjati: pg_type.typlen, typalign (c, s, i, d: padding qiymat shu chegaradan boshlanishi uchun qo'yilishi, hisob boshi ma'lumot ketma-ketligining boshi) va typstorage (p, e, m, x) ta'rifi; pg_attribute.attalign va attstorage pg_type'dan ko'chirilgan nusxa ekani"
  - id: rogov
    note: "PostgreSQL 14 Internals (PostgreSQL 14 bo'yicha): alignment va padding g'oyasi uchun fon; bu darsdagi har bir raqam PostgreSQL 19 hujjati, varatt.h va laboratoriya natijasi bilan qayta tekshirilgan"
quiz:
  - q: "Ikki jadval: A (flag boolean, id bigint) va B (id bigint, flag boolean). Har ikkisida bitta qator. Qaysi biri va nega kichik?"
    options:
      - "A kichik: boolean eng kichik tur, birinchi turganda bigint oldida padding talab qilinmaydi"
      - "Ikkalasi bir xil: ustunlar tartibi diskdagi hajmga emas, so'rov natijasining tartibiga ta'sir qiladi"
      - "B kichik: A jadvalda boolean'dan keyin bigint tekislanishi uchun 7 bayt padding qo'shiladi"
      - "A kichik: PostgreSQL boolean'ni keyingi bigint qiymatining ortiqcha baytlari ichiga joylaydi"
    answer: 2
    explain: "typalign = d bo'lgan bigint qiymati 8 ga karrali offsetdan boshlanishi kerak. A jadvalda boolean 0-baytda, undan keyin bigint 8-baytdan boshlanadi: 7 bayt padding, jami 16. B da bigint 0-baytda, boolean 8-baytda: jami 9 bayt. Tartib diskdagi hajmga ta'sir qiladi, shuning uchun A ni kichik deb ko'rsatadigan sabablar ham noto'g'ri."
  - q: "uuid ustuni (16 bayt, typalign = c) boolean ustunidan keyin keladi. Orada padding bo'ladimi?"
    options:
      - "Yo'q: typalign = c, istalgan offset mos"
      - "Ha, 7 bayt: uuid 8 baytli chegaraga tekislanadi"
      - "Ha, 15 bayt: uuid o'z hajmi 16 ga tekislanadi"
      - "Ha, 3 bayt: uuid 4 baytli chegaraga tekislanadi"
    answer: 0
    explain: "Alignment turning hajmiga emas, typalign belgisiga bog'liq: uuid ning typalign = c (char alignment), ya'ni 1 bayt chegarasi, shuning uchun padding kerak emas. Laboratoriyada pg_type: uuid 16 bayt, c. Aksincha bigint, float8 va timestamptz 8 bayt hajmli va d alignment talab qiladi."
  - q: "Quyidagi ustunlar to'plami uchun qaysi tartib qator hajmini eng kichik qiladi: smallint, boolean, bigint, int, boolean (hammasi NOT NULL, text yo'q)?"
    options:
      - "smallint, bigint, boolean, int, boolean"
      - "boolean, bigint, smallint, int, boolean"
      - "bigint, int, smallint, boolean, boolean"
      - "int, bigint, smallint, boolean, boolean"
    answer: 2
    explain: "Eng katta alignment'lilardan boshlaymiz: bigint (0-8), int (8-12), smallint (12-14), boolean (14), boolean (15): jami 16 bayt, padding yo'q. Boshqa tartiblarda padding paydo bo'ladi, masalan int, bigint, smallint tartibida int dan keyin bigint 8 ga tekislanishi uchun 4 bayt yo'qoladi."
  - q: "text ustunida 'abc' saqlangan. Jadvalning o'zida pg_column_size(v) = 4, lekin pg_column_size('abc'::text) = 7 chiqdi. Nega farq bor?"
    options:
      - "Jadvalga yozishda 'abc' pglz bilan siqiladi, xotiradagi literal esa siqilmagan holda qoladi"
      - "Jadvalda qiymat header'i 1 baytli (1 + 3), literalda esa 4 baytli (4 + 3)"
      - "Jadvaldagi qiymat uchun pg_column_size belgilarni sanab, ustiga bitta til kodi baytini qo'shadi"
      - "Literalda matndan keyin NULL terminator va 2 bayt tur belgisi saqlanadi, jadvalda esa yo'q"
    answer: 1
    explain: "126 baytgacha qiymat diskda 1 baytli header (varatt.h: qisqa varlena, alignment talab qilmaydi) bilan yoziladi, shuning uchun 'abc' 4 bayt. Xotiradagi (hali jadvalga yozilmagan) qiymat odatiy 4 baytli header bilan turadi. Siqish bu qisqa qiymatda bo'lmaydi, NULL terminator esa PostgreSQL'ning text turida yo'q."
  - q: "50 million qatorli jadvalda har qatorda 8 bayt padding yo'qotilmoqda. Ustunlarni qayta tartiblash uchun nima qilish kerak?"
    options:
      - "`ALTER TABLE ... ALTER COLUMN ... SET POSITION` bilan ustunlarni kerakli o'ringa ko'chirish"
      - "Hech narsa: jadvalda `VACUUM FULL` ishga tushganda ustunlar hajmiga qarab o'zi qayta tartiblanadi"
      - "Jadvalni to'xtatib, `pg_attribute.attnum` qiymatlarini `UPDATE` bilan yangi tartibga o'zgartirish"
      - "Yangi tartibli jadval yaratib, ma'lumotni unga ko'chirish va eski jadvalni yangisiga almashtirish"
    answer: 3
    explain: "Ustunlar tartibi (attnum) jadval yaratilganda belgilanadi va mavjud jadvalda o'zgartirilmaydi, bunday ALTER TABLE buyrug'i yo'q. Katalogni qo'lda o'zgartirish diskdagi tuple'larni ma'nosiz qiladi (bu tuple'lar eski tartibda yozilgan). VACUUM tuple tuzilishiga tegmaydi. To'g'ri yo'l: yangi tartibli jadvalga ko'chirish va almashtirish, odatda ish yukini to'xtatmaslik uchun bosqichma-bosqich."
  - q: "Jadval (id int, v text, n int), qator (1, 'ab', 7). Ma'lumot qismi 12 bayt chiqdi. Agar ustunlar (id, n, v) tartibida bo'lsa, 11 bayt chiqdi. Birinchisida bir baytning yo'qolishi qayerdan?"
    options:
      - "`v` dan keyingi int 4 ga tekislanadi, shuning uchun 1 bayt padding qo'yiladi"
      - "text qiymati oxirida 1 baytli terminator saqlaydi, (id, n, v) tartibida u tushib qoladi"
      - "`n` oxirgi ustun bo'lgani uchun qatorga 1 baytli null bitmap ham qo'shib yoziladi"
      - "`n` text'dan keyin kelgani uchun 8 baytga tekislanib, 1 bayt padding talab qiladi"
    answer: 0
    explain: "Qisqa varlena 3 bayt (1 header + 2 belgi) oladi va 4-baytdan 7-baytgacha turadi. Keyingi int 4 ga karrali offsetdan boshlanishi kerak: 7 emas, 8. Bitta bayt padding. Ustunlar (id, n, v) tartibida int'lar 0-8 da yonma-yon, text 8-11 da, padding yo'q. Tekislash int uchun 4 bayt, shuning uchun int 8 baytga tekislanadi degan fikr xato."
  - q: "t_bad jadvalida tuple 64 bayt (lp_len = 64), t_good da 47 bayt. 100 000 qatordan keyin sahifalar soni 834 va 637. Nega farq 64/47 dan kamroq?"
    options:
      - "Katta jadvalda PostgreSQL sahifalarni fonda siqadi va t_bad ko'proq siqilib, farq kamayadi"
      - "Har tuple 8 baytga yaxlitlanib, ustiga line pointer qo'shiladi: haqiqiy nisbat 68/52 ga yaqin"
      - "Birinchi sahifada xizmat ma'lumoti ko'p joy oladi va bu ikki jadval nisbatini tekislab yuboradi"
      - "lp_len padding'ni hisobga olgan, sahifada esa padding tashlanib, tuple'lar zich joylanadi"
    answer: 1
    explain: "Sahifadagi haqiqiy joy: MAXALIGN(lp_len) + 4. 47 bayt 48 ga yaxlitlanadi va 52 ga aylanadi, 64 esa 68. 8168 / 68 = 120 qator, 8168 / 52 = 157 qator: 100 000 qator uchun 834 va 637 sahifa. Hisob header va line pointer ham joy olishini ko'rsatadi, shuning uchun foiz ma'lumot qismidagi farqdan kichik. Siqish bu yerda ishtirok etmaydi."
task:
  title: "Ustunlarni tejamkor tartibda joylash"
  prompt: |
    Starter `events` jadvalini (50 000 qator) va unga nusxa bo'lgan `events_packed` jadvalini yaratadi. `events_packed` ustunlari `events` dagi tartibda turibdi, shuning uchun u kichrayishga erishmaydi. Vazifa: `events_packed` ni qayta yarating, ustunlarini padding eng kam bo'ladigan tartibda joylang va ma'lumotni `events` dan ko'chiring.

    Talablar:

    - `events_packed` da `events` dagi hamma sakkiz ustun bo'lsin (nomlari va turlari o'zgarmasin), faqat tartibi boshqa;
    - qatorlar soni va qiymatlar `events` bilan bir xil bo'lsin (`id` bo'yicha solishtiriladi);
    - `events_packed` ning 0-sahifasidagi eng katta `lp_len` 58 baytdan oshmasin;
    - `events_packed` fayli `events` dan kichik bo'lsin.
  lang: sql
  starter: |
    create extension pageinspect;
    create table events (
      is_ok boolean,
      id bigint,
      kind smallint,
      created_at timestamptz,
      retries int,
      is_test boolean,
      user_id bigint,
      note text
    );
    insert into events
    select true, g, 1, timestamptz '2026-01-01 00:00:00+00' + g * interval '1 second', 0, false, g % 1000, 'x'
    from generate_series(1, 50000) g;

    create table events_packed (like events);
    insert into events_packed select * from events;

    select pg_relation_size('events') / 8192 as pages_events,
           pg_relation_size('events_packed') / 8192 as pages_packed;
  solution: |
    create extension pageinspect;
    create table events (
      is_ok boolean,
      id bigint,
      kind smallint,
      created_at timestamptz,
      retries int,
      is_test boolean,
      user_id bigint,
      note text
    );
    insert into events
    select true, g, 1, timestamptz '2026-01-01 00:00:00+00' + g * interval '1 second', 0, false, g % 1000, 'x'
    from generate_series(1, 50000) g;

    create table events_packed (
      id bigint,
      created_at timestamptz,
      user_id bigint,
      retries int,
      kind smallint,
      is_ok boolean,
      is_test boolean,
      note text
    );
    insert into events_packed (id, created_at, user_id, retries, kind, is_ok, is_test, note)
    select id, created_at, user_id, retries, kind, is_ok, is_test, note from events;

    select pg_relation_size('events') / 8192 as pages_events,
           pg_relation_size('events_packed') / 8192 as pages_packed;
  solutionNotes: |
    - `create table ... (like events)` ustunlarni asl tartibda nusxalaydi, shuning uchun hajm o'zgarmaydi. Tartib yangi `CREATE TABLE` da qo'lda beriladi, ma'lumot esa ustun nomlari bilan ko'chiriladi (`select *` o'rniga aniq ro'yxat, aks holda qiymatlar noto'g'ri ustunga tushadi).
    - Eng katta alignment'lilar birinchi: `bigint`, `timestamptz`, `bigint` (har biri 8, jami 24), keyin `int` (4, 28 gacha), `smallint` (2, 30 gacha), ikkita `boolean` (1 bayt, 32 gacha), oxirida `text`. Padding yo'q: ma'lumot 32 bayt, qisqa varlena (`'x'`, 1 bayt header va 1 bayt belgi) 2 bayt qo'shadi, jami 34, header bilan `lp_len` 58.
    - Asl tartibda (`is_ok`, `id`, `kind`, ...) har bigint'dan oldin 7 baytgacha padding turadi, shuning uchun ma'lumot qismi 50 bayt, `lp_len` 74.
    - Oxirgi varlena ustun (`text`) bilan alignment tejalmaydi: u 1 baytli header bilan alignment talab qilmaydi, lekin undan keyin int yoki bigint kelsa padding yana paydo bo'ladi.
  checklist:
    - "events_packed da events dagi hamma ustun bor, faqat tartibi boshqa"
    - "Ma'lumot ustun nomlari bilan ko'chirilgan (select * emas)"
    - "bigint va timestamptz birinchi, so'ng int, smallint, boolean, oxirida text"
    - "0-sahifadagi eng katta lp_len 58 dan oshmaydi"
---

## Muammo

Ikki jadval bor, ikkalasida bir xil ustunlar va bir xil ma'lumot: foydalanuvchi hodisalari (events). Ularning birida fayl ancha katta. Farq bitta narsada: ustunlar `CREATE TABLE` da qanday tartibda yozilgani. Yuz million qatorli jadvalda bu gigabaytlar, ularga xotira keshi, backup va disk I/O ham ko'payadi. Hech bir qator ma'lumotni yo'qotmagan, hech bir ustun keraksiz emas, lekin "bo'sh" baytlar tuple ichida joy olib yotibdi.

Ikkinchi savol: `pg_column_size('abc'::text)` 7 qaytaradi, jadvalda saqlangan shu qiymat esa 4. Uchinchisi: nega `boolean` ustuni 1 bayt bo'lsa ham, uni `bigint` ning yoniga qo'yish 8 bayt qo'shadi? Bu hodisalarning hammasi ma'lumot turlarining diskdagi tasvirining ikki xususiyati: alignment va varlena header.

## Asosiy g'oya

Oldingi darsda tuple 23 baytlik header, ixtiyoriy null bitmap va ma'lumotdan iboratligini ko'rdik. Ma'lumot `t_hoff` dan boshlanadi va ustunlarni ketma-ket, katalogdagi tartibda (`pg_attribute.attnum`) yozadi. Tuple'da ustunlar nomi, chegarasi yoki uzunligi yozilmagan: ularni o'qish uchun faqat katalogdagi `attlen` va `attalign` ga tayanamiz. Shu sababli diskdagi baytlarning ma'nosi butunlay jadvalning tavsifiga bog'liq.

### Uch xil hajm

Har tur `pg_type.typlen` bilan tavsiflanadi:

- Musbat son: fixed-width tur. `boolean` 1 bayt, `smallint` 2, `integer` va `date` 4, `bigint`, `double precision` va `timestamptz` 8, `uuid` 16.
- `-1`: varlena (variable length) tur: `text`, `varchar`, `numeric`, `jsonb`, massivlar. Qiymatning o'zida uzunlik maydoni (header) turadi.
- `-2`: C-satr (`cstring`), jadval ustuni sifatida ishlatilmaydi.

Hujjatga ko'ra, faqat fixed-width ustunlardan iborat va NULL'siz tuple'dagina ustunga to'g'ridan-to'g'ri offset bo'yicha murojaat qilish mumkin. Boshqa hollarda ustunlar ketma-ket o'tib o'qiladi: PostgreSQL har ustun uchun NULL bo'lmaganini tekshiradi, alignment'ni hisoblaydi va uzunlikni qo'shadi. Shuning uchun tez-tez o'qiladigan ustunlarni boshiga qo'yish ham foydali.

### Alignment

Protsessorlar xotirani hajmiga karrali manzillardan o'qishni afzal ko'radi (ba'zi arxitekturalar faqat shunday o'qiy oladi). PostgreSQL buni diskdagi tuple ichida ham saqlaydi: har tur `typalign` bilan alignment talabini beradi.

| `typalign` | Chegara | Misol turlar |
|---|---|---|
| `c` | 1 bayt (talab yo'q) | `boolean`, `"char"`, `uuid` |
| `s` | 2 bayt | `smallint` |
| `i` | 4 bayt | `integer`, `date`, `text` va boshqa varlena turlar |
| `d` | 8 bayt (ko'p platformalarda) | `bigint`, `double precision`, `timestamptz` |

Qiymat shu chegaraga karrali offsetdan boshlanishi kerak: undan oldingi ustun tugagan joyda bo'sh baytlar (padding) qo'yiladi. Hujjatga ko'ra hisoblash boshi ma'lumot ketma-ketligining boshi, ya'ni `t_hoff`, u o'zi MAXALIGN (odatda 8) ga karrali, shuning uchun offsetlarni ma'lumot boshidan sanasa bo'ladi.

```mermaid
flowchart LR
    subgraph bad["A: boolean, bigint (16 bayt)"]
      direction LR
      a1["boolean 1"] --> a2["padding 7"] --> a3["bigint 8"]
    end
    subgraph good["B: bigint, boolean (9 bayt)"]
      direction LR
      b1["bigint 8"] --> b2["boolean 1"]
    end
```

Qoida oddiy: padding faqat kichik alignment'li ustundan keyin katta alignment'li ustun kelganda paydo bo'ladi. Shuning uchun eng katta alignment'lilarni oldinga, kichiklarini orqaga qo'yish padding'ni yo'qotadi: avval `bigint` / `timestamptz` / `double precision`, keyin `integer` / `date`, keyin `smallint`, keyin `boolean`. Varlena ustunlar (`text`, `jsonb`, `numeric`) eng oxirga, chunki ularning hajmi oldindan noma'lum va undan keyingi ustun offsetini oldindan hisoblab bo'lmaydi.

### Varlena header

Varlena qiymatning boshida uzunlik maydoni turadi. Odatda u 4 bayt, lekin `varatt.h` ga ko'ra, jadvaldagi qiymat 126 baytgacha ma'lumotga ega bo'lsa, PostgreSQL uni 1 baytli qisqa header bilan saqlaydi. 1 baytli header alignment talab qilmaydi: u har qanday offsetdan boshlanadi. 4 baytli header esa 4 chegarasiga tekislanadi. Natijada kichik matnlar (kodlar, statuslar, nomlar) deyarli bepul: `'a'` 2 bayt, `''` 1 bayt. Katta qiymatlar (2 KB dan oshganda) siqiladi yoki tashqariga chiqariladi (TOAST, 11-darsda), unda header ham boshqa shaklda bo'ladi.

## Chuqurroq: hisob va chegara holatlar

### Padding qanday hisoblanadi

Ustunning offseti oldingi ustun tugagan joyni (`endpos`) o'z alignment'iga yuqoriga yaxlitlash bilan topiladi:

`offset = ceil(endpos / align) * align`, padding = `offset - endpos`.

Birinchi ustun 0 dan boshlanadi. Hisob tuple'ning har qatoriga bir xil, NULL'li qatorda NULL ustun o'tkazib yuboriladi (u joy olmaydi, padding uning o'rnida hisoblanmaydi) va keyingi ustun oldingi to'ldirilgan ustunning oxiriga qarab joylashadi.

Tuple oxirida ham yaxlitlash bor, lekin boshqa joyda: `lp_len` (header bilan tuple'ning haqiqiy hajmi) aniq o'lchamda, sahifada esa tuple MAXALIGN (8 bayt) gacha to'ldirib joylanadi. Shuning uchun sahifada bitta tuple `MAXALIGN(lp_len) + 4` joy oladi (4 bayt line pointer). Bu yerdan chiqadigan xulosa: hajm 8 baytlik pog'onalar bilan o'zgaradi. Qatorni 1 baytga qisqartirish ba'zan hech narsa bermaydi, 8 baytga qisqartirish esa to'liq 8 bayt beradi.

### Turlarning hajmi

Fixed-width turlar uchun hamma narsa `typlen`: `bigint` 8 bayt, `integer` 4. Varlena turlarda hajm qiymatga bog'liq:

- `text`, `varchar(n)`: ma'lumot uzunligi plus header (1 yoki 4 bayt). `varchar(n)` va `text` diskda bir xil: `n` faqat tekshiruv uchun, joy tejamaydi.
- `char(n)` (`bpchar`): doim `n` belgigacha bo'sh joy bilan to'ldiriladi va varlena bo'lgani uchun header ham oladi: `char(10)` ga `'abc'` yozsangiz ham 11 bayt (1 header + 10 belgi). Qisqa kodlar uchun u `text` dan ham qimmat, faqat belgilar soni qat'iy bo'lsa mantiqli.
- `numeric`: hajmi raqamlar soniga bog'liq, kichik qiymat uchun 5 bayt, 12345678.123 uchun 9 (laboratoriyada ko'rasiz). `bigint` aniq 8 bayt va alignment'ga ega, shuning uchun sanash uchun `numeric` o'rniga `integer` yoki `bigint` ishlating.
- `uuid`: 16 bayt, lekin `typalign = c`, ya'ni padding talab qilmaydi. Ma'lumot jihatdan ikkita `bigint` ga teng.
- `boolean`: 1 bayt, 8 ta boolean 8 bayt joy oladi. Ko'p boolean bayroq kerak bo'lsa, ularni yonma-yon qo'ying: ular orasida padding yo'q.
- `timestamptz` va `timestamp`: ikkalasi 8 bayt (`typalign = d`). `date` 4 bayt, `i`.

`pg_attribute.attalign` `pg_type.typalign` ning nusxasi, shuning uchun jadvaldagi har ustun uchun alignment'ni jadval ichidan ham ko'rish mumkin (`pg_attribute` ning `attlen`, `attalign`).

### Qaysi tartib

Amaliy qoida:

1. 8 baytli alignment: `bigint`, `double precision`, `timestamptz`, `timestamp`, `interval` (16 bayt, `d`).
2. 4 baytli alignment: `integer`, `real`, `date`.
3. 2 baytli: `smallint`.
4. 1 baytli: `boolean`, `"char"`, `uuid`.
5. Varlena: `text`, `numeric`, `jsonb`, massivlar.

Ammo semantik tartibni ham hisobga oling: `id` va tashqi kalitlar tabiiy ravishda boshida turadi, ular odatda `bigint`, ya'ni qoidaga ham mos. Muhim bitta joy: jadval yaratilgandan keyin tartibni o'zgartirib bo'lmaydi. `ALTER TABLE` ustun qo'shadi (oxiriga), olib tashlaydi, lekin ustunni ko'chirmaydi. Ustunni olib tashlash jadvalni qayta yozmaydi ham: u `pg_attribute` da ko'rinmas bo'lib qoladi va joy (eski tuple'larda) hali bo'lishi mumkin. Tartibni to'g'rilash uchun yangi jadval yaratib, ma'lumotni ko'chirish kerak, shuning uchun bu qarorni jadval loyihalashdan oldin qabul qilgan ma'qul (95-darsda sxema dizayni).

## Misol: padding'ni o'lchaymiz

Birinchi tajriba: turlarning o'zi. `pg_type` dan hajm, alignment va saqlash strategiyasini o'qiymiz.

```pg run
select typname, typlen, typalign, typstorage
from pg_type
where typname in ('bool', 'int2', 'int4', 'int8', 'float8', 'timestamptz', 'date', 'uuid', 'text', 'numeric', 'bpchar', 'jsonb')
order by typlen desc, typname;
```

```text
 typname     | typlen | typalign | typstorage
-------------+--------+----------+------------
 uuid        | 16     | c        | p
 float8      | 8      | d        | p
 int8        | 8      | d        | p
 timestamptz | 8      | d        | p
 date        | 4      | i        | p
 int4        | 4      | i        | p
 int2        | 2      | s        | p
 bool        | 1      | c        | p
 bpchar      | -1     | i        | x
 jsonb       | -1     | i        | x
 numeric     | -1     | i        | m
 text        | -1     | i        | x
(12 rows)
```

`typlen` = -1 varlena turlarni ajratadi (`text`, `numeric`, `jsonb`, `bpchar`). `uuid` 16 bayt, lekin alignment `c`: u 8 baytlik `float8`, `int8`, `timestamptz` (`d`) dan farqli joylashtirish talab qilmaydi. Varlena turlarning alignment'i `i` (4 bayt), chunki 4 baytli header shunday tekislanadi. `typstorage` ustuni (`p`, `x`, `m`) TOAST strategiyasi, 11-darsda.

Endi bitta qator, bitta ma'lumot: ikki xil ustunlar tartibi. Offsetlarni rekursiv so'rov bilan hisoblaymiz (yuqoridagi formula) va haqiqiy tuple baytlari bilan solishtiramiz.

```pg run
create extension pageinspect;
create table t_bad (a boolean, b bigint, c boolean, d bigint, e boolean, f int);
insert into t_bad values (true, 1, false, 2, true, 3);

with recursive cols as (
  select attnum, attname, attlen::int as attlen,
         case attalign when 'c' then 1 when 's' then 2 when 'i' then 4 else 8 end as al
  from pg_attribute
  where attrelid = 't_bad'::regclass and attnum > 0
), lay as (
  select attnum, attname, attlen, al, 0 as off, 0 as pad, attlen as endpos
  from cols where attnum = 1
  union all
  select c.attnum, c.attname, c.attlen, c.al,
         ((l.endpos + c.al - 1) / c.al) * c.al,
         ((l.endpos + c.al - 1) / c.al) * c.al - l.endpos,
         ((l.endpos + c.al - 1) / c.al) * c.al + c.attlen
  from lay l join cols c on c.attnum = l.attnum + 1
)
select attname, attlen, al as align, off, pad, endpos from lay order by attnum;

select t_hoff, length(t_data) as data_len, t_data from heap_page_items(get_raw_page('t_bad', 0));
```

```text
 attname | attlen | align | off | pad | endpos
---------+--------+-------+-----+-----+--------
 a       | 1      | 1     | 0   | 0   | 1
 b       | 8      | 8     | 8   | 7   | 16
 c       | 1      | 1     | 16  | 0   | 17
 d       | 8      | 8     | 24  | 7   | 32
 e       | 1      | 1     | 32  | 0   | 33
 f       | 4      | 4     | 36  | 3   | 40
(6 rows)

 t_hoff | data_len | t_data
--------+----------+------------------------------------------------------------------------------------
 24     | 40       | \x01000000000000000100000000000000000000000000000002000000000000000100000003000000
(1 row)
```

Hisob: `a` (boolean) 0-baytda, `endpos` = 1. `b` (bigint, 8) 8 ga yaxlitlanadi: `off` = 8, `pad` = 7, `endpos` = 16. `c` 16 da, `d` yana 7 baytlik padding bilan 24 da, `e` 32 da, `f` (int, 4) 36 da (3 bayt padding), tugash 40. Jami: ma'lumot 40 bayt, ularning 17 bayti padding. Haqiqiy tuple (`t_data`) shuni tasdiqlaydi: `01`, undan keyin ettita `00`, keyin bigint 1 (`0100000000000000`), `00` (c = false) va yana yetti nol, bigint 2, `01` (e), uchta nol, so'ng int 3 (`03000000`). 40 bayt, hisobdagi bilan bir xil. Header `t_hoff` = 24, ya'ni ma'lumot sahifadagi tuple ichida 24-baytdan boshlanadi.

Endi tartibni to'g'rilaymiz: bir xil ma'lumot, bir xil ustunlar.

```pg run
create extension pageinspect;
create table t_bad (a boolean, b bigint, c boolean, d bigint, e boolean, f int);
create table t_good (b bigint, d bigint, f int, a boolean, c boolean, e boolean);
insert into t_bad values (true, 1, false, 2, true, 3);
insert into t_good values (1, 2, 3, true, false, true);

select 't_bad' as tbl, lp_len, t_hoff, length(t_data) as data_len, (lp_len + 7) / 8 * 8 + 4 as bytes_in_page
from heap_page_items(get_raw_page('t_bad', 0))
union all
select 't_good', lp_len, t_hoff, length(t_data), (lp_len + 7) / 8 * 8 + 4
from heap_page_items(get_raw_page('t_good', 0));
```

```text
 tbl    | lp_len | t_hoff | data_len | bytes_in_page
--------+--------+--------+----------+---------------
 t_bad  | 64     | 24     | 40       | 68
 t_good | 47     | 24     | 23       | 52
(2 rows)
```

`t_good` da `bigint`, `bigint`, `int` ketma-ket (16 + 4 = 20 baytda tugaydi), uchta `boolean` 20, 21, 22-baytlarda: jami ma'lumot 23 bayt, padding yo'q. Tuple 47 bayt (`lp_len`), `t_bad` esa 64. Sahifada MAXALIGN bilan yaxlitlanadi: 48 + 4 = 52 va 64 + 4 = 68 bayt. Katta jadvalda farqni ko'ramiz:

```pg run
create table t_bad (a boolean, b bigint, c boolean, d bigint, e boolean, f int);
create table t_good (b bigint, d bigint, f int, a boolean, c boolean, e boolean);
insert into t_bad select true, g, false, g, true, g from generate_series(1, 100000) g;
insert into t_good select g, g, g, true, false, true from generate_series(1, 100000) g;

select pg_relation_size('t_bad') / 8192 as bad_pages,
       pg_relation_size('t_good') / 8192 as good_pages,
       pg_size_pretty(pg_relation_size('t_bad')) as bad_size,
       pg_size_pretty(pg_relation_size('t_good')) as good_size;
```

```text
 bad_pages | good_pages | bad_size | good_size
-----------+------------+----------+-----------
 834       | 637        | 6672 kB  | 5096 kB
(1 row)
```

100 000 qator uchun 834 va 637 sahifa: `8168 / 68 = 120` qator `t_bad` sahifasiga, `8168 / 52 = 157` qator `t_good` ga sig'adi (`ceil(100000 / 120)` = 834, `ceil(100000 / 157)` = 637). Ma'lumot bir xil, jadval 24 foiz kichik, demak sequential scan, `VACUUM`, backup va buffer'dagi joy ham shuncha kam.

Varlena qiymatlar.

```pg run
create table s (id int, v text);
insert into s values (1, 'a'), (2, repeat('a', 126)), (3, repeat('a', 127)), (4, ''), (5, repeat('a', 1000));
select id, length(v) as chars, pg_column_size(v) as stored_bytes from s order by id;

create table n (id int, v numeric, c char(10), u uuid);
insert into n values (1, 1, 'abc', gen_random_uuid()), (2, 12345678.123, 'abc', gen_random_uuid());
select id, pg_column_size(v) as numeric_bytes, pg_column_size(c) as char10_bytes, pg_column_size(u) as uuid_bytes
from n order by id;

select pg_column_size('abc'::text) as literal_bytes;
```

```text
 id | chars | stored_bytes
----+-------+--------------
 1  | 1     | 2
 2  | 126   | 127
 3  | 127   | 131
 4  | 0     | 1
 5  | 1000  | 1004
(5 rows)

 id | numeric_bytes | char10_bytes | uuid_bytes
----+---------------+--------------+------------
 1  | 5             | 11           | 16
 2  | 9             | 11           | 16
(2 rows)

 literal_bytes
---------------
 7
(1 row)
```

`'a'` 2 bayt (1 header + 1 belgi), `''` 1 bayt, 126 belgi 127 bayt. 127 belgidan boshlab header 4 baytga o'tadi: 131 bayt (127 + 4), 1000 belgi 1004. 1 baytli header chegarasi shu: 126 baytgacha ma'lumot. `numeric` 1 uchun 5 bayt, 12345678.123 uchun 9 bayt (qiymatga bog'liq). `char(10)` 'abc' ni 10 belgigacha to'ldirib 11 bayt oladi. `uuid` 16. Oxirgi qatorda literal `'abc'::text` 7 bayt: xotiradagi qiymat 4 baytli header bilan turadi (4 + 3), jadvalga yozilganda esa header 1 baytga qisqaradi va qiymat 4 bayt oladi.

Va nihoyat varlenadan keyingi int.

```pg run
create extension pageinspect;
create table m1 (id int, v text, n int);
insert into m1 values (1, 'ab', 7);
create table m2 (id int, n int, v text);
insert into m2 values (1, 7, 'ab');

select 'm1 (id, v, n)' as tbl, lp_len, length(t_data) as data_len from heap_page_items(get_raw_page('m1', 0))
union all
select 'm2 (id, n, v)', lp_len, length(t_data) from heap_page_items(get_raw_page('m2', 0));
```

```text
 tbl           | lp_len | data_len
---------------+--------+----------
 m1 (id, v, n) | 36     | 12
 m2 (id, n, v) | 35     | 11
(2 rows)
```

`m1` da `id` 0-4, `'ab'` 1 baytli header bilan 3 bayt (4-7), keyingi `int` 4 chegarasiga tekislanadi: 7 emas 8 dan boshlanadi, 1 bayt padding, tugash 12. `m2` da ikkala `int` yonma-yon (0-8), `text` 8-11: padding yo'q, 11 bayt. Varlenani oxiriga qo'yishning yana bir foydasi shu.

### Mashq: ustunlarni tejamkor tartibda joylash

Starter `events` jadvalini (sakkiz ustun: `boolean`, `bigint`, `smallint`, `timestamptz`, `int`, `boolean`, `bigint`, `text`, tartibsiz) va unga `like` bilan olingan nusxani yaratadi. `like` tartibni ham ko'chiradi, shuning uchun nusxa kichrayishga erishmaydi. Uni to'g'ri tartibli yangi jadval bilan almashtiring.

```pg run
create extension pageinspect;
create table events (
  is_ok boolean,
  id bigint,
  kind smallint,
  created_at timestamptz,
  retries int,
  is_test boolean,
  user_id bigint,
  note text
);
insert into events
select true, g, 1, timestamptz '2026-01-01 00:00:00+00' + g * interval '1 second', 0, false, g % 1000, 'x'
from generate_series(1, 50000) g;

create table events_packed (like events);
insert into events_packed select * from events;

select pg_relation_size('events') / 8192 as pages_events,
       pg_relation_size('events_packed') / 8192 as pages_packed;
```

```pg test
select 'events_packed da sakkiz ustun bor' as test,
       (select count(*) from pg_attribute where attrelid = 'events_packed'::regclass and attnum > 0 and not attisdropped) = 8 as ok;
select 'ustun nomlari va turlari events bilan bir xil' as test,
       (select array_agg(attname::text || ':' || atttypid::text order by attname)
        from pg_attribute where attrelid = 'events_packed'::regclass and attnum > 0 and not attisdropped)
       = (select array_agg(attname::text || ':' || atttypid::text order by attname)
          from pg_attribute where attrelid = 'events'::regclass and attnum > 0 and not attisdropped) as ok;
select 'qatorlar soni va qiymatlar bir xil' as test,
       (select count(*) from events_packed) = 50000
       and (select count(*) from events e join events_packed p using (id)
            where e.user_id = p.user_id and e.created_at = p.created_at and e.kind = p.kind
              and e.retries = p.retries and e.is_ok = p.is_ok and e.is_test = p.is_test and e.note = p.note) = 50000 as ok;
select '0-sahifada lp_len 58 dan oshmaydi' as test,
       (select max(lp_len) from heap_page_items(get_raw_page('events_packed', 0))) <= 58 as ok;
select 'events_packed fayli kichikroq' as test,
       pg_relation_size('events_packed') < pg_relation_size('events') as ok;
```

## Qachon qo'llamaslik kerak

Ustunlar tartibini optimallash foydali, lekin ortiqcha.

- Kichik jadvalda ahamiyatsiz. Million qatordan kam jadvalda 8-16 bayt farq megabaytlarda o'lchanadi. Ustun tartibi bilan band bo'lishdan oldin eng katta jadvallaringizni `pg_total_relation_size` bo'yicha saralang va ularning ichida padding qancha ekanini hisoblang.
- Tartib yaratilgandan keyin o'zgarmaydi. Mavjud katta jadvalni qayta tartiblash uchun yangi jadvalga ko'chirish kerak va bu operatsiya qulf yoki ko'chirish vaqtini (to'liq nusxa) talab qiladi. Foyda xarajatdan oshishini avval hisoblang.
- Semantikani baytga almashtirmang. Bog'liq ustunlar (`street`, `city`, `zip`) yoki `id` va `created_at` mantiqiy tartibda turishi kodni o'qishni osonlashtiradi. Padding tejalishi bir necha foiz bo'lsa, o'qilishi yomonlashgan sxema qimmatroq. `SELECT *` va ORM'lar ustun tartibiga tayanmasligi kerak, lekin ko'p kod shunga bog'liq.
- `boolean` ustunlar ko'p bo'lsa (o'nlab bayroq), ularni bitta `integer`/`bigint` bit maydoniga yoki `jsonb` ga aylantirish kerakmi, deb o'ylash o'rinli, ammo faqat ular aslida joyni yeganida. Bir nechta `boolean` yonma-yon qo'yilsa padding allaqachon yo'qoladi.
- `char(n)` ni "tez" deb ishlatmang. U `text` dan tezroq emas, faqat bo'sh joy bilan to'ldirilgan va varlena header oladi.
- `smallint` dan joy tejash umidida foydalanmang, agar uning keyingi ustuni 4 yoki 8 baytli bo'lsa: padding tejamni yeydi. `smallint` ni `boolean` yoki boshqa `smallint` yonida qo'ying.

## Production'da

Jadval hajmini va undagi samarasiz joyni baholash:

- `pg_column_size(jadval.*)` har qatorning tuple hajmini, `pg_column_size(ustun)` bitta ustun hajmini beradi. Qator hajmini real ma'lumotlar bo'yicha `avg(pg_column_size(t.*))` bilan o'lchang, so'ng `(tuple + 7) / 8 * 8 + 4` formula bilan sahifada qanchaga aylanishini hisoblang.
- Jadvalning padding'ini baholash uchun `pg_attribute` dagi `attlen`, `attalign` (yuqoridagi rekursiv so'rov) va `pg_type` ni ishlating. Real serverda `pgstattuple` extension'i o'rtacha tuple hajmi va bo'sh joyni beradi (33-darsda).
- Yangi jadval loyihalashda ustunlarni kattalik bo'yicha tartiblang va migratsiya shablonida shuni qoida qiling. Jadval allaqachon production'da bo'lsa, mexanizmni (`CREATE TABLE ... ; INSERT ... SELECT ...; RENAME`) ma'lumot hajmiga qarab rejalashtiring, qulflar bilan bog'liq xavflar 70-darsda (DDL va qulflar).
- Indeks yozuvlariga ham alignment qo'llaniladi: ko'p ustunli indeksda ham ustunlar tartibi hajmga ta'sir qilishi mumkin, lekin u yerda tartibni birinchi navbatda so'rov naqshlari belgilaydi (40-darsda).

## Xulosa

- Tuple'dagi ustunlar katalogdagi tartibda ketma-ket yoziladi; ularni o'qish uchun faqat `attlen` va `attalign` kerak, tuple'ning o'zida ustun chegaralari yo'q.
- Har tur `typalign` (`c`, `s`, `i`, `d`) bo'yicha 1, 2, 4 yoki 8 baytga tekislanadi; kichik alignment'li ustundan keyin katta alignment'li ustun kelsa, orasiga padding qo'yiladi. `uuid` 16 bayt, lekin alignment talab qilmaydi.
- Eng katta alignment'lilar birinchi (`bigint`, `timestamptz`), keyin `int`, `smallint`, `boolean`, oxirida varlena: laboratoriyada bu bir qatorni 64 dan 47 baytga va 100 000 qatorli jadvalni 834 dan 637 sahifaga qisqartirdi.
- Varlena qiymat 126 baytgacha 1 baytli header (alignment talab qilmaydi), undan katta 4 baytli header bilan saqlanadi; `char(n)` har doim `n` belgigacha to'ldiriladi.
- Sahifada tuple MAXALIGN (8 bayt) gacha yaxlitlanadi va 4 baytlik line pointer qo'shiladi: hajm 8 baytlik pog'onalar bilan o'zgaradi.
- Ustunlar tartibini mavjud jadvalda o'zgartirib bo'lmaydi: loyihalash bosqichida qaror qiling yoki yangi jadvalga ko'chiring. Keyingi dars: qator hajmi sahifaga sig'masa nima bo'ladi (TOAST).
