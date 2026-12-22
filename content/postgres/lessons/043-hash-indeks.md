---
n: 43
slug: hash-indeks
title: "Hash indeks"
summary: "Hash indeks kalitning o'zini emas, 4 baytlik hash kodini saqlaydi: uzun matn kalitlar uchun B-tree'dan kichik, faqat = operatori bilan ishlaydi. Metapage, bucket page, overflow page va bitmap page; linear hashing bo'yicha bucket split, fillfactor 75 va ffactor; unique, multicolumn, INCLUDE, tartiblash va index-only scan yo'qligi; ko'p takrorlanadigan qiymatlarda overflow zanjirlari; pageinspect bilan hash_metapage_info va hash_page_type; B-tree o'rniga qachon hash tanlash mumkin va qachon mumkin emas."
duration: 50
sources:
  - id: pg-hash
    note: "Hash Indexes bo'limi: indeks faqat 4 baytlik hash kodini saqlaydi va shu sababli lossy, faqat = operatori va faqat bitta ustun, unique tekshiruvi yo'q, bucket va overflow page, bucket split foreground'da bajariladi, indeksni qisqartirish faqat REINDEX bilan, sahifa turlari ro'yxati"
  - id: pg-indexes
    note: "Indexes bobi: indeks turlari va ularning operatorlari, hash indeks = operatori uchun, indeksdan foydalanish qoidalari; pg_am xossalari bilan solishtirish uchun asos"
  - id: rogov
    note: "Kitobning hash indeks haqidagi qismi (PostgreSQL 14 bo'yicha) fon sifatida; sahifa tuzilishi, ffactor va split qoidalari 19 manba kodi (src/backend/access/hash) va laboratoriya bilan qayta tekshirilgan"
quiz:
  - q: "Jadvalda 64 belgili token ustida faqat WHERE token = $1 so'rovi bor. Hash indeks shu ustun uchun B-tree'dan nega kichik bo'lishi mumkin?"
    options:
      - "Hash indeks kalitni siqilgan holda saqlaydi, B-tree esa uni siqmasdan yozadi"
      - "Hash indeks kalit o'rniga 4 baytlik hash kodi va TID saqlaydi"
      - "Hash indeks token'ning birinchi 4 belgisini indekslab, qolganini heap'da qoldiradi"
      - "Hash indeks NULL va takrorlanuvchi qiymatlarni o'tkazib yuborib, joy tejaydi"
    answer: 1
    explain: "Hash indeks tuple'i kalit qiymatini emas, uning 32 bitli hash kodini saqlaydi, shuning uchun kalit hajmi indeks hajmiga ta'sir qilmaydi. B-tree esa kalitning to'liq nusxasini saqlaydi. Bu ham indeksni lossy qiladi (hash to'qnashuvi bo'lishi mumkin), shuning uchun heap'dagi qiymat qayta tekshiriladi. Kalitni siqib saqlash ham, faqat birinchi belgilarni indekslash ham yo'q."
  - q: "Quyidagilardan qaysi biri hash indeks bilan bajarib bo'lmaydi?"
    options:
      - "WHERE token = 'abc' qidiruvi"
      - "Bitmap index scan'da qatnashish"
      - "EXCLUDE USING hash (token WITH =) cheklovi"
      - "CREATE UNIQUE INDEX ... USING hash"
    answer: 3
    explain: "Hash access method unique indekslarni qo'llamaydi: CREATE UNIQUE INDEX xatoga olib keladi ('access method \"hash\" does not support unique indexes'). Tenglik qidiruvi va bitmap scan ishlaydi. EXCLUDE USING hash (... WITH =) esa laboratoriyada yaratiladi: u cheklov sifatida tenglik bo'yicha takrorlanishni taqiqlaydi, lekin UNIQUE yoki PRIMARY KEY o'rnini to'liq bosmaydi."
  - q: "Hash indeksdagi ntuples = 50000, ffactor = 307, maxbucket = 255. Navbatdagi INSERT split'ni boshlaydimi?"
    options:
      - "Yo'q: ntuples hali ffactor * (maxbucket + 1) = 78592 chegarasidan oshmagan"
      - "Ha: bucket boshiga o'rtacha 195 yozuv to'g'ri kelyapti, bu chegaradan katta"
      - "Ha: split har safar biror bucket uchun overflow page kerak bo'lganda boshlanadi"
      - "Yo'q: split INSERT paytida emas, navbatdagi VACUUM ichida bajariladi"
    answer: 0
    explain: "Split sharti: ntuples > ffactor * (maxbucket + 1). Bu yerda 307 * 256 = 78592, 50000 undan kichik, demak hali bucket qo'shilmaydi. Split foreground'da, INSERT ichida bajariladi, VACUUM'ga bog'liq emas. Overflow page alohida mexanizm: bitta bucket to'lsa zanjir uzayadi, lekin bucket soni o'zgarmaydi."
  - q: "Ustunda faqat 10 xil qiymat bor, jadvalda 50000 qator. shard bo'yicha hash indeks yaratildi. Nima kuzatiladi?"
    options:
      - "Hash qiymatlari bor-yo'g'i 10 ta bo'lgani uchun indeks B-tree'dan ham kichik chiqadi"
      - "PostgreSQL takroriy qiymatlar juda ko'pligini ko'rib, hash indeks yaratishni rad etadi"
      - "10 ta bucket uzun overflow zanjirlari bilan o'sadi, qidiruv esa zanjirni to'liq aylanadi"
      - "Bucket'lar soni xil qiymatlar soniga moslashib, 10 taga tushadi va zanjir bo'lmaydi"
    answer: 2
    explain: "Bir xil qiymat har doim bir xil bucket'ga tushadi. Laboratoriyada shu ko'rinadi: 256 ta bucket page bilan birga 120 ta overflow page paydo bo'ladi va qidiruv zanjirni oxirigacha o'qiydi. Hujjat hash indeksni noyob yoki deyarli noyob ma'lumotlar uchun tavsiya qiladi. Bucket'lar soni qiymatlar soniga emas, ntuples va ffactor'ga bog'liq."
  - q: "SELECT * FROM sessions WHERE token > 'ff' uchun token ustida hash indeks bor. Planner nima qiladi?"
    options:
      - "Hash indeksni ishlatadi, chunki hash kodlar kalitlar tartibini saqlab qoladi"
      - "Seq Scan tanlaydi: hash indeks = ni qo'llaydi, kalit tartibini saqlamaydi"
      - "Indeksni shu so'rov uchun avtomatik B-tree'ga aylantirib, oraliqni o'qiydi"
      - "Xato qaytaradi, chunki > operatori hash opclass'iga kiritilmagan bo'ladi"
    answer: 1
    explain: "Hash funksiya kalitlar orasidagi tartibni yo'q qiladi, shuning uchun >, <, BETWEEN, LIKE 'abc%' va ORDER BY hash indeks bilan bajarilmaydi. Planner bunday so'rovga boshqa indeks bo'lmasa Seq Scan beradi (laboratoriyada shunday). Xato qaytmaydi: shunchaki indeks yaroqsiz."
  - q: "Hash indeksli jadvaldagi ommaviy DELETE'dan keyin indeks fayli hajmi o'zgarmadi. Nima qilish mumkin?"
    options:
      - "VACUUM FULL bo'sh bucket'larni kesadi, REINDEX esa bunda yordam bermaydi"
      - "Hech narsa: hash indeks qisqarmaydi va REINDEX ham eski hajmda qayta quradi"
      - "ALTER INDEX ... SET (fillfactor = 100) faylni darhol zichlab, qisqartiradi"
      - "REINDEX bilan qayta qurish: oddiy VACUUM faylni OS'ga qaytarib bera olmaydi"
    answer: 3
    explain: "Hujjatga ko'ra hash indeksni qisqartirish yoki bucket sonini kamaytirish imkoni yo'q, faqat REINDEX uni qayta quradi. Oddiy VACUUM bo'sh overflow page'larni boshqa bucket'larda ishlatish uchun bo'shatadi, xolos: fayl OS'ga qaytmaydi. fillfactor faqat yangi qurilayotgan indeksga ta'sir qiladi."
  - q: "Quyidagi holatlardan qaysi birida B-tree o'rniga hash indeks tanlash mantiqli?"
    options:
      - "Uzun, deyarli noyob kalit (token yoki URL) bo'yicha tenglik qidiruvi"
      - "created_at bo'yicha oxirgi yozuvlarni ORDER BY ... LIMIT bilan olish kerak"
      - "email ustida UNIQUE cheklovi kerak va qidiruv faqat tenglik bilan bo'ladi"
      - "(tenant_id, status) ikki ustuni bo'yicha birgalikda tenglik filtri kerak"
    answer: 0
    explain: "Hash indeks uchun ideal holat: uzun, deyarli noyob kalit va faqat tenglik. UNIQUE, ORDER BY va ko'p ustunli indeks hash qo'llamaydigan imkoniyatlar. Shunda ham farq (hajm, bir-ikki buffer) har doim sezilarli bo'lmaydi: B-tree'ni almashtirishdan oldin o'lchang."
task:
  title: "URL qidiruvi uchun hash indeks"
  prompt: |
    `urls` jadvalida 30000 ta uzun URL bor va ilova ularni faqat `WHERE url = $1` bilan qidiradi (hech qachon oraliq, LIKE yoki tartiblash yo'q). Hozir `url` ustida B-tree indeks (`urls_url_btree`) turibdi va u URL'larning to'liq nusxasini saqlaydi.

    Vazifa: B-tree indeksni olib tashlang va uning o'rniga `urls_url_hash` nomli hash indeks yarating. Natijada `urls` jadvalida bitta indeks qolsin, tenglik so'rovi esa shu indeksni ishlatsin. Tekshiruv katalogdan indeks turini va nomini, jadvaldagi indekslar sonini va tenglik so'rovining rejasini (`EXPLAIN (FORMAT JSON)`) tekshiradi.
  lang: sql
  starter: |
    create table urls as
    select i as id,
           'https://shop.example/catalog/' || md5(i::text) || '/' || md5((i * 3)::text) || '?ref=' || (i % 50) as url
    from generate_series(1, 30000) i;

    create index urls_url_btree on urls (url);
    vacuum analyze urls;

    -- Shu yerdan pastga yozing: B-tree o'rniga hash indeks.

    select c.relname, a.amname, pg_relation_size(c.oid) as bytes
    from pg_index i
    join pg_class c on c.oid = i.indexrelid
    join pg_am a on a.oid = c.relam
    where i.indrelid = 'urls'::regclass;
  solution: |
    create table urls as
    select i as id,
           'https://shop.example/catalog/' || md5(i::text) || '/' || md5((i * 3)::text) || '?ref=' || (i % 50) as url
    from generate_series(1, 30000) i;

    create index urls_url_btree on urls (url);
    vacuum analyze urls;

    -- Shu yerdan pastga yozing: B-tree o'rniga hash indeks.
    drop index urls_url_btree;
    create index urls_url_hash on urls using hash (url);

    select c.relname, a.amname, pg_relation_size(c.oid) as bytes
    from pg_index i
    join pg_class c on c.oid = i.indexrelid
    join pg_am a on a.oid = c.relam
    where i.indrelid = 'urls'::regclass;
  solutionNotes: |
    - Ilova faqat `=` bilan qidirgani uchun hash indeksning cheklovlari (oraliq, tartib, unique yo'q) bu jadvalga zarar qilmaydi. Kalit uzun (qariyb 130 belgi), hash indeks esa uni emas, 4 baytlik hash kodini saqlaydi.
    - Eski indeksni `drop index` bilan olib tashlamasangiz, jadvalda ikkita indeks qoladi: ortiqcha indeks har INSERT va UPDATE'ni sekinlashtiradi (48-darsda) va rejani ham tanlash mumkin bo'lgan variantga aylantiradi.
    - Hash indeksni `using hash` bilan yaratish kerak, aks holda `CREATE INDEX` default'da B-tree yaratadi.
    - Tekshiruv rejani `EXPLAIN (FORMAT JSON)` bilan oladi: bitta tenglik so'rovi (1 / 30000 selectivity) uchun planner hash indeksni ishlatadi.
  checklist:
    - "urls_url_btree o'chirilgan"
    - "urls_url_hash nomli indeks mavjud va u hash access method'ida"
    - "urls jadvalida aynan bitta indeks qolgan"
    - "WHERE url = ... so'rovi rejada urls_url_hash'ni ishlatadi"
---

## Muammo

Auth servisida `sessions` jadvali bor: har qatorda 64 belgili token (masalan ikkita MD5 yoki base64 qiymat). Jadvalga ulanishdan keyin token bo'yicha bitta qator olinadi: `WHERE token = $1`, boshqa so'rov yo'q. Standart yo'l B-tree indeks. 50 000 qatorda u 4,8 MB joy egallaydi, jadvalning o'zi esa 5,2 MB: indeks jadvalga yaqin hajmga yetadi. Qatorlar millionlab bo'lganda shunday indeks `shared_buffers` ga sig'may qoladi.

Savol ikki qismli. Birinchidan, B-tree har kalitning to'liq nusxasini saqlaydi, ya'ni indeks hajmi kalit hajmiga bog'liq. Agar qidiruv faqat tenglik bo'lsa, kalitni saqlash shartmi? Ikkinchidan, B-tree'da qidiruv ildizdan barg sahifagacha tushadi, har qidiruvda shu yo'l bosib o'tiladi. Tenglik uchun to'g'ridan-to'g'ri kerakli sahifaga o'tib bo'lmaydimi?

Hash indeks aynan shu ikkala savolga javob: kalit o'rniga hash kod, daraxt o'rniga bucket'larga to'g'ridan-to'g'ri o'tish. Bu darsda u qanday qurilgani, qaysi vaqtda B-tree'dan yaxshi va nega ko'p hollarda baribir B-tree tanlanishini ko'ramiz. B-tree tuzilishi 37-darsda batafsil.

## Asosiy g'oya

### Hash kod va bucket

Hash indeksda har qator uchun bitta indeks tuple bo'ladi, unda ikki narsa saqlanadi: kalitning 32 bitli hash kodi va qatorning TID'i. Kalitning o'zi indeksda yo'q. Shuning uchun:

- Kalit qancha uzun bo'lsa ham, indeks tuple hajmi bir xil. Hujjat shuni aytadi: indeks UUID yoki URL kabi uzun qiymatlarda B-tree'dan ancha kichik bo'lishi mumkin. Kalit uzunligiga B-tree'dagi kabi chegara ham yo'q.
- Indeks lossy: ikki xil kalit bir xil hash kod berishi mumkin (to'qnashuv). Shuning uchun indeksdan topilgan qator heap'da qayta tekshiriladi (recheck).
- Indeks kalitni bermaydi, shuning uchun index-only scan (41-darsda) hash indeks bilan mumkin emas: access method'ning `amcanreturn` funksiyasi yo'q.

Qidiruv shunday ishlaydi: so'rovdagi qiymatning hash kodi hisoblanadi, kodning pastki bitlari bo'yicha bucket raqami topiladi va faqat shu bucket'ning sahifalari o'qiladi. Bucket'ning birinchi sahifasi bucket page, to'lib qolsa unga zanjir bo'lib ulanadigan sahifalar overflow page deyiladi. Bitta sahifa ichida tuple'lar hash kod bo'yicha tartiblangan, shuning uchun sahifa ichida binary search ishlaydi. Turli sahifalar orasida tartib kafolati yo'q.

```mermaid
flowchart LR
    Q["WHERE token = $1"] --> H["hash kod, 32 bit"]
    H --> M["bucket raqami = kod va maska"]
    M --> B["bucket page"]
    B --> O["overflow page"]
    B --> T["heap: TID bo'yicha qator"]
    O --> T
```

### Cheklovlar

Hash funksiya kalitlar orasidagi tartibni yo'q qiladi, shuning uchun qolgan cheklovlar tabiiy. Ularni kod ham tasdiqlaydi (`hashhandler` ichidagi xossalar): `amcanorder` = false, `amcanunique` = false, `amcanmulticol` = false, `amcaninclude` = false. Amalda:

- faqat `=` operatori: `>`, `<`, `BETWEEN`, `LIKE 'abc%'`, `ORDER BY` hash indeks bilan bajarilmaydi;
- faqat bitta ustun, `INCLUDE` yo'q;
- `UNIQUE` va `PRIMARY KEY` hash indeks bilan yaratilmaydi;
- index-only scan yo'q;
- parallel build yo'q (`amcanbuildparallel` = false).

Bitmap scan va orqaga qarab skanerlash (`amcanbackward`) esa ishlaydi. Hujjatga ko'ra hash indeks to'liq crash recoverable: u WAL'ga yoziladi va replikatsiyada ishlaydi.

## Chuqurroq: sahifa turlari, bucket split va fillfactor

### To'rt turdagi sahifa

Hash indeks faylida to'rt xil sahifa bor:

| Tur | Vazifasi |
| --- | --- |
| metapage | 0-sahifa, doim shu joyda: bucket soni, maskalar, `ntuples`, `ffactor`, overflow sahifalar xaritasi |
| bucket page | bucket'ning birinchi, doimiy sahifasi |
| overflow page | bucket to'lganda zanjirga ulanadigan qo'shimcha sahifa |
| bitmap page | bo'shatilgan va qayta ishlatish mumkin bo'lgan overflow sahifalarni kuzatadi |

Har backend metapage'ning nusxasini relcache'da saqlaydi, shuning uchun har qidiruvda metapage'ni qulflash shart emas. Nusxa bucket split bo'lmaguncha to'g'ri bucket raqamini beradi.

### Bucket soni qanday o'sadi

Indeks qurilganda bucket'lar soni jadvaldagi taxminiy qatorlar sonini `ffactor` ga bo'lib, ikkining darajasigacha yuqoriga yaxlitlash bilan topiladi. `ffactor` bitta bucket'ga to'g'ri keladigan tuple'lar soni: u `fillfactor` (hash uchun default 75) bo'yicha hisoblanadi. Tuple 20 bayt joy oladi (indeks tuple sarlavhasi 8, hash kod 8 gacha yaxlitlangan, line pointer 4), shuning uchun 8192 * 75 / 100 / 20 = 307. Laboratoriyada ham `ffactor` = 307 chiqadi.

Keyin indeks o'sadi. Har INSERT'dan keyin `ntuples` > `ffactor * (maxbucket + 1)` bo'lsa, bitta yangi bucket qo'shiladi va aynan bitta mavjud bucket "split" qilinadi: uning tuple'laridan bir qismi yangi bucket'ga ko'chadi. Bu linear hashing usuli: indeks doim bir bucket'ga o'sadi, butun jadvalni qayta hash qilish kerak emas. Metapage'dagi `maxbucket`, `highmask` va `lowmask` shu xaritani boshqaradi. Bucket page'lar ikkining darajalari bo'yicha guruhlab ajratiladi (README'da split point deyiladi): katta guruhlarda ular to'rt bosqichga bo'linadi, shunda indeks birdaniga ikki baravar kattalashmaydi.

Muhim oqibat: split foreground'da, ya'ni INSERT qilayotgan backend ichida bajariladi. Hujjat shuning uchun tez o'sayotgan jadvallarda hash indeksdan ehtiyot bo'lishni aytadi. Split algoritmi crash-safe: yarim qolsa qayta davom ettirilishi mumkin.

### Overflow va tozalash

Bucket page to'lsa, unga overflow page ulanadi. Qidiruv shu bucket'ning butun zanjirini o'qiydi. Qiymatlar teng taqsimlansa zanjir qisqa. Lekin bir xil qiymat har doim bir xil bucket'ga tushadi: juda ko'p takrorlanadigan qiymatlarda zanjir cheksiz uzayadi, bucket'larni ko'paytirish esa yordam bermaydi. Hujjat shuning uchun hash indeksni noyob yoki deyarli noyob ma'lumotlar uchun tavsiya qiladi.

Tozalash: B-tree kabi hash indeks ham `LP_DEAD` bilan belgilangan tuple'larni deferred tarzda o'chiradi (simple index tuple deletion). Joy yetmay qolsa, yangi overflow page ochishdan oldin ularni tozalashga urinadi. `VACUUM` tuple'larni zichlaydi va bo'shagan overflow page'larni boshqa bucket'lar uchun qayta ishlatishga tayyorlaydi, lekin faylni operatsion tizimga qaytarmaydi. Indeksni qisqartirish yoki bucket sonini kamaytirish imkoni yo'q: faqat `REINDEX` (47-darsda).

## Misol: laboratoriyada hash indeks

Avval hajm. 50 000 ta token (ikki MD5 ketma-ket, 64 belgi) uchun ikkala turdagi indeks yaratamiz va metapage'ni `pageinspect` bilan ochamiz.

```pg run
create extension pageinspect;
create table sessions as
select i as id, md5(i::text) || md5((i * 7)::text) as token
from generate_series(1, 50000) i;
create index sessions_tok_btree on sessions (token);
create index sessions_tok_hash on sessions using hash (token);
vacuum analyze sessions;

select relname, relpages, pg_relation_size(oid) as bytes
from pg_class
where relname in ('sessions', 'sessions_tok_btree', 'sessions_tok_hash')
order by relname;

select ntuples, ffactor, maxbucket, highmask, lowmask, nmaps
from hash_metapage_info(get_raw_page('sessions_tok_hash', 0));

select hash_page_type(get_raw_page('sessions_tok_hash', n)) as page_type, count(*)
from generate_series(0, (pg_relation_size('sessions_tok_hash') / 8192 - 1)::int) n
group by 1
order by 1;
```

```text
 relname            | relpages | bytes
--------------------+----------+---------
 sessions           | 640      | 5242880
 sessions_tok_btree | 586      | 4800512
 sessions_tok_hash  | 258      | 2113536
(3 rows)

 ntuples | ffactor | maxbucket | highmask | lowmask | nmaps
---------+---------+-----------+----------+---------+-------
 50000   | 307     | 255       | 511      | 255     | 1
(1 row)

 page_type | count
-----------+-------
 bitmap    | 1
 bucket    | 256
 metapage  | 1
(3 rows)
```

Birinchi jadval: hash indeks 258 sahifa (2,1 MB), B-tree 586 sahifa (4,8 MB), ya'ni 64 belgili kalitda hash indeks 2,3 baravar kichik. Ikkinchi jadval metapage: `ntuples` = 50000, `ffactor` = 307, `maxbucket` = 255. Indeks qurilganda 50000 / 307 = 163 bucket kerak bo'lgan, ikkining darajasigacha yaxlitlanib 256 bucket (maxbucket 255, `highmask` 511, `lowmask` 255) ajratilgan. Hozir 50000 < 307 * 256 = 78592, shuning uchun split hali kerak emas. Uchinchi jadval fayl tarkibi: 1 metapage, 256 bucket page va 1 bitmap page, overflow page yo'q: kalitlar bir tekis taqsimlangan.

Endi qidiruv. Bitta tokenni tenglik bilan topamiz va `Buffers` ni kuzatamiz, so'ng xuddi shuni B-tree bilan takrorlaymiz. Har variantda faqat bitta indeks qoldiramiz, shunda planner tanlay olmaydi.

```pg run
create extension pageinspect;
create table sessions as
select i as id, md5(i::text) || md5((i * 7)::text) as token
from generate_series(1, 50000) i;
create index sessions_tok_hash on sessions using hash (token);
vacuum analyze sessions;

select count(*) from sessions where token = md5('777') || md5((777 * 7)::text);

explain (analyze, buffers, costs off, timing off, summary off)
select id from sessions where token = md5('777') || md5((777 * 7)::text);

drop index sessions_tok_hash;
create index sessions_tok_btree on sessions (token);
vacuum analyze sessions;

select level from bt_metap('sessions_tok_btree');

select count(*) from sessions where token = md5('777') || md5((777 * 7)::text);

explain (analyze, buffers, costs off, timing off, summary off)
select id from sessions where token = md5('777') || md5((777 * 7)::text);
```

```text
 count
-------
 1
(1 row)

Index Scan using sessions_tok_hash on sessions (actual rows=1.00 loops=1)
  Index Cond: (token = 'f1c1592588411002af340cbaedd6fc33e3c9cb08585a40829bc88130b0b8ebdf'::text)
  Index Searches: 1
  Buffers: shared hit=2
Planning:
  Buffers: shared hit=3

 level
-------
 2
(1 row)

 count
-------
 1
(1 row)

Index Scan using sessions_tok_btree on sessions (actual rows=1.00 loops=1)
  Index Cond: (token = 'f1c1592588411002af340cbaedd6fc33e3c9cb08585a40829bc88130b0b8ebdf'::text)
  Index Searches: 1
  Buffers: shared hit=4
Planning:
  Buffers: shared hit=3
```

Hash indeks bilan `Buffers: shared hit=2`: bitta bucket page va heap sahifasi (metapage backend'ning relcache nusxasidan olinadi). B-tree'da `level` = 2 (ildiz, oraliq va barg sahifa), shuning uchun heap bilan birga 4 sahifa. Farq ikkita buffer: katta jadvalda (daraxt balandligi oshganda) va keshga sig'maydigan indeksda bu "logical I/O" farqi kattaroq bo'ladi, lekin odatda juda katta emas. Shuning uchun hash indeksning asosiy foydasi ko'pincha qidiruv tezligi emas, indeks hajmi.

Endi cheklovlar. Har xatoni atayin chaqiramiz.

```pg run
create table sessions as
select i as id, md5(i::text) || md5((i * 7)::text) as token
from generate_series(1, 50000) i;
create index sessions_tok_hash on sessions using hash (token);
vacuum analyze sessions;

create unique index sessions_uniq on sessions using hash (token);
create index sessions_multi on sessions using hash (id, token);
alter table sessions add constraint sessions_token_excl exclude using hash (token with =);

explain (costs off) select id from sessions where token > 'ff';
explain (costs off) select id from sessions where token like 'ab%';
explain (costs off) select id from sessions order by token limit 5;

select a.amname, p.name as property, pg_indexam_has_property(a.oid, p.name) as supported
from pg_am a, unnest(array['can_order', 'can_unique', 'can_multi_col', 'can_include', 'can_exclude']) p(name)
where a.amname in ('btree', 'hash')
order by a.amname, p.name;
```

```text
ERROR: access method "hash" does not support unique indexes

ERROR: access method "hash" does not support multicolumn indexes

Seq Scan on sessions
  Filter: (token > 'ff'::text)

Seq Scan on sessions
  Filter: (token ~~ 'ab%'::text)

Limit
  ->  Sort
        Sort Key: token
        ->  Seq Scan on sessions

 amname | property      | supported
--------+---------------+-----------
 btree  | can_exclude   | t
 btree  | can_include   | t
 btree  | can_multi_col | t
 btree  | can_order     | t
 btree  | can_unique    | t
 hash   | can_exclude   | t
 hash   | can_include   | f
 hash   | can_multi_col | f
 hash   | can_order     | f
 hash   | can_unique    | f
(10 rows)
```

`CREATE UNIQUE INDEX` va ikki ustunli hash indeks xato beradi, boshqa buyruqlar esa bajarilaveradi. Uchinchi buyruq (`EXCLUDE USING hash`) esa o'tadi: exclusion constraint operator `=` uchun hash indeksdan foydalana oladi, ya'ni tenglik bo'yicha takrorlanishni taqiqlaydi. Bu UNIQUE bilan bir xil emas: ustun foreign key'ning mo'ljali bo'la olmaydi. Keyingi uch reja `>`, `LIKE 'ab%'` va `ORDER BY` uchun hash indeksni ishlatmaydi: faqat `Seq Scan` (oxirgisida `Sort` bilan). Oxirgi jadval B-tree va hash'ning `pg_indexam_has_property` bo'yicha farqini ko'rsatadi: hash `can_exclude` dan boshqasini qo'llamaydi.

Uzun kalit chegarasi. B-tree'da indeks tuple bitta sahifaning uchdan bir qismidan oshmasligi kerak, hash esa hash kodni saqlagani uchun bunday chegara bilan to'qnashmaydi:

```pg run
create table docs (id int, body text);
insert into docs
select i, (select string_agg(md5(i::text || j::text), '') from generate_series(1, 400) j)
from generate_series(1, 3) i;

select id, length(body) as chars from docs order by id;

create index docs_body_btree on docs (body);
create index docs_body_hash on docs using hash (body);

select pg_relation_size('docs_body_hash') as hash_bytes;
select count(*) from docs where body = (select body from docs where id = 2);
```

```text
 id | chars
----+-------
 1  | 12800
 2  | 12800
 3  | 12800
(3 rows)

ERROR: index row requires 12480 bytes, maximum size is 8191

 hash_bytes
------------
 49152
(1 row)

 count
-------
 1
(1 row)
```

12 800 belgili matn B-tree'ga sig'maydi: PostgreSQL xato qaytaradi (bu yerda indeks tuple umumiy hajm chegarasi haqidagi xabar chiqdi, kichikroq oshishda B-tree o'z chegarasi haqida xabar beradi). Hash indeks esa baribir 4 baytlik kod saqlaydi, indeks yaratiladi va tenglik qidiruvi to'g'ri ishlaydi. Bunday matnni indekslash kerak bo'lsa, ko'pincha unga mos hash ustun yoki ifoda indeksi ham ishlatiladi (42-darsda).

Endi muammoli holat: kam xil qiymat.

```pg run
create extension pageinspect;
create table sessions as
select i as id, i % 10 as shard from generate_series(1, 50000) i;
create index sessions_shard_hash on sessions using hash (shard);
vacuum analyze sessions;

select ntuples, ffactor, maxbucket
from hash_metapage_info(get_raw_page('sessions_shard_hash', 0));

select hash_page_type(get_raw_page('sessions_shard_hash', n)) as page_type, count(*)
from generate_series(0, (pg_relation_size('sessions_shard_hash') / 8192 - 1)::int) n
group by 1
order by 1;

select pg_relation_size('sessions_shard_hash') / 8192 as pages;
```

```text
 ntuples | ffactor | maxbucket
---------+---------+-----------
 50000   | 307     | 255
(1 row)

 page_type | count
-----------+-------
 bitmap    | 1
 bucket    | 256
 metapage  | 1
 overflow  | 120
(4 rows)

 pages
-------
 378
(1 row)
```

Bu safar indeks 50000 tuple uchun 256 bucket ajratdi, lekin faqat 10 ta turli qiymat bor, ya'ni faqat 10 ta bucket ishlatiladi. Har biriga 5000 tuple tushadi va ular overflow page zanjiriga aylanadi: 120 overflow page. Indeks oldingi misoldagi (bir tekis taqsimlangan) 258 sahifadan kattaroq (378 sahifa) va `shard = 3` qidiruvi butun zanjirni o'qiydi. Bunday ustun uchun hash indeksning ma'nosi yo'q.

### Mashq: URL qidiruvi uchun hash indeks

`urls` jadvalida B-tree indeks bor. Ilova faqat `url = $1` bilan qidiradi. B-tree'ni olib tashlab, uning o'rniga `urls_url_hash` hash indeksini yarating.

```pg run
create table urls as
select i as id,
       'https://shop.example/catalog/' || md5(i::text) || '/' || md5((i * 3)::text) || '?ref=' || (i % 50) as url
from generate_series(1, 30000) i;

create index urls_url_btree on urls (url);
vacuum analyze urls;

-- Shu yerdan pastga yozing: B-tree o'rniga hash indeks.

select c.relname, a.amname, pg_relation_size(c.oid) as bytes
from pg_index i
join pg_class c on c.oid = i.indexrelid
join pg_am a on a.oid = c.relam
where i.indrelid = 'urls'::regclass;
```

```pg test
select 'urls_url_hash indeksi mavjud va hash access method''ida' as test,
       exists (
         select 1 from pg_index i
         join pg_class c on c.oid = i.indexrelid
         join pg_am a on a.oid = c.relam
         where c.relname = 'urls_url_hash' and a.amname = 'hash' and i.indrelid = 'urls'::regclass
       ) as ok;
select 'indeks url ustida' as test,
       coalesce((select pg_get_indexdef(indexrelid) like '%(url)%' from pg_index where indexrelid = to_regclass('urls_url_hash')), false) as ok;
select 'urls_url_btree o''chirilgan' as test,
       to_regclass('urls_url_btree') is null as ok;
select 'jadvalda aynan bitta indeks qolgan' as test,
       (select count(*) from pg_index where indrelid = 'urls'::regclass) = 1 as ok;
create function pg_temp.plan_json(q text) returns text language plpgsql as $$
declare j json;
begin
  execute 'explain (format json) ' || q into j;
  return j::text;
end $$;
select 'tenglik so''rovi urls_url_hash''ni ishlatadi' as test,
       pg_temp.plan_json('select id from urls where url = ''https://shop.example/catalog/x''') like '%urls_url_hash%' as ok;
select 'tenglik so''rovi to''g''ri qatorni topadi' as test,
       (select count(*) from urls where url = (select url from urls where id = 123)) = 1 as ok;
```

## Qachon qo'llamaslik kerak

Hash indeks B-tree'ning umumiy o'rnini bosmaydi, undan faqat tor holatlarda ustun.

- Unique cheklov kerak bo'lsa. `PRIMARY KEY`, `UNIQUE` va foreign key'ning mo'ljali faqat B-tree bilan. `EXCLUDE USING hash` faqat tekshiruvga yetadi.
- Bir kun kelib oraliq, `ORDER BY`, `LIKE 'prefiks%'` yoki ko'p ustunli filtr kerak bo'lishi mumkin bo'lsa. Hash indeksni keyin o'zgartirish uchun uni qayta qurish kerak, B-tree esa bu so'rovlarning hammasini qamrab oladi.
- Ko'p takrorlanadigan qiymatlarda (status, shard, flag, mamlakat kodi). Yuqoridagi laboratoriya ko'rsatganidek, overflow zanjirlari indeksni kattalashtiradi va qidiruvni sekinlashtiradi.
- Tez o'sayotgan jadvalda. Bucket split INSERT ichida bajariladi va yozish kechikishini oshirishi mumkin. Katta o'chirishlardan keyin hash indeks o'zi kichraymaydi.
- Kalit B-tree'ga zo'rg'a sig'adigan, lekin farq kichik bo'lsa. Hash indeksning ustunligi asosan uzun kalitlarda hajm va ba'zan bir-ikkita buffer. Almashtirishdan oldin ikkala variantni o'z ma'lumotingizda `pg_relation_size` va `EXPLAIN (ANALYZE, BUFFERS)` bilan o'lchang.
- Index-only scan kerak bo'lsa: hash indeks kalitni qaytarmaydi.

Tez-tez uchraydigan noto'g'ri tasavvur: "hash O(1), B-tree O(log n), demak hash tezroq". Ko'rdingiz: farq ikkita buffer, chunki B-tree'ning yuqori sahifalari deyarli doim keshda. Keyin hash indeksning o'z narxlari bor: recheck, overflow zanjirlari, split.

## Production'da

- Indeks hajmi: `pg_relation_size('indeks_nomi')` va `pg_stat_user_indexes` (48-darsda). Hash indeks o'sishda to'xtamasa va jadval qatorlari kamaysa, `REINDEX` bilan qayta quring (47-darsda).
- Overflow ulushi: `pageinspect` bilan `hash_page_type` bo'yicha sahifalar turlarini sanang. Overflow soni bucket sonidan yuqori bo'lsa, kalit taqsimoti notekis: B-tree yoki partial indeksga o'ting (42-darsda).
- Metapage: `hash_metapage_info` dagi `ntuples`, `ffactor` va `maxbucket` bilan indeksning split'ga qanchalik yaqinligini baholang.
- `pageinspect` ni production'da o'rnatish superuser huquqini talab qiladi va ehtiyotkorlik bilan ishlatiladi: u xom sahifa ma'lumotini ko'rsatadi.
- Rejani tekshiring: `Index Cond` bilan hash indeks ishlatilayotganini va `Recheck` yuki ortiqcha emasligini `EXPLAIN (ANALYZE, BUFFERS)` bilan ko'ring. Hash indeks WAL'ga yoziladi, shuning uchun standby'da ham ishlaydi.

## Xulosa

- Hash indeks kalit o'rniga 4 baytlik hash kod va TID saqlaydi: uzun kalitlarda B-tree'dan ancha kichik va uzunlik chegarasi yo'q, lekin lossy, heap'da recheck bor.
- Faqat `=`, faqat bitta ustun: unique, `INCLUDE`, tartiblash, oraliq, index-only scan va `LIKE` yo'q (`EXCLUDE USING hash` mumkin).
- Fayl: metapage, bucket page'lar, overflow page'lar va bitmap page. Bucket'lar soni qurilishda `ntuples / ffactor` bilan topiladi, keyin `ntuples > ffactor * (maxbucket + 1)` bo'lganda foreground'da bittadan split bo'ladi.
- Ko'p takrorlanadigan qiymatlar overflow zanjirlariga aylanadi: hash indeks noyob yoki deyarli noyob kalitlar uchun.
- Hash indeks qisqarmaydi va bucket'lari kamaymaydi: faqat `REINDEX`.
- Tanlashdan oldin o'lchang: farq asosan hajmda, buffer farqi odatda kichik.
