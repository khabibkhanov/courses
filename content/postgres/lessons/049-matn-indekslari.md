---
n: 49
slug: matn-indekslari
title: "Matn indekslari: collation, LIKE, text_pattern_ops va pg_trgm"
summary: "B-tree tartibi collation'ga bog'liq, shuning uchun non-C collation'da LIKE 'abc%' oddiy indeksdan foydalana olmaydi. text_pattern_ops va varchar_pattern_ops, C collation'li indeks, ICU va libc farqi, collation versiyasi o'zgarganda indeks buzilishi. '%abc%' va ILIKE uchun pg_trgm (gin_trgm_ops, gist_trgm_ops), trigram'lar, similarity, word_similarity, eng kam uzunlik cheklovi va KNN."
duration: 55
sources:
  - id: pg-trgm
    note: "pg_trgm bo'limi: trigram tushunchasi (har so'z oldiga ikki, orqasiga bitta bo'sh joy), similarity, word_similarity, % va <% operatorlari, pg_trgm.similarity_threshold (standart 0.3), GiST va GIN opclass'lari, LIKE/ILIKE/regex qidiruvi, trigram bo'lmagan pattern to'liq indeks skaneriga aylanishi"
  - id: pg-indexes
    note: "Indexes bobi, Operator Classes bo'limi: text_pattern_ops, varchar_pattern_ops, bpchar_pattern_ops (non-C locale'da LIKE uchun), ular < > <= >= va ORDER BY uchun yaramasligi, C locale'da kerak emasligi; kollatsiya va indeks"
  - id: winand
    note: "Use The Index, Luke: LIKE filtri va indeks (prefiks va wildcard o'rni) g'oyasi fon sifatida; bu darsdagi barcha sonlar va rejalar PostgreSQL 19 laboratoriyasidan olingan"
quiz:
  - q: "Ma'lumotlar bazasi en_US.UTF-8 locale'da yaratilgan, name ustida oddiy B-tree indeks bor. WHERE name LIKE 'abc%' nima uchun odatda indeksdan foydalanmaydi?"
    options:
      - "LIKE operatori B-tree opclass'lariga kirmaydi va u bilan ishlamaydi"
      - "Locale tartibida prefiksni >= va < oralig'iga aylantirib bo'lmaydi"
      - "en_US.UTF-8 da B-tree matnni emas, uning hash kodini tartiblab saqlaydi"
      - "LIKE registrni farqlaydi, en_US indeksi esa registrsiz tartiblangan"
    answer: 1
    explain: "Prefiks qidiruvi diapazonga aylantirilishi uchun indeks tartibi qator bo'yicha belgi-belgi (bayt tartibida) bo'lishi kerak. Locale qoidalari esa tinish belgilarini, registrni va diakritiklarni boshqacha tartiblaydi. Hujjat non-C locale'da oddiy indeks LIKE uchun ishlatilmasligini va yechim xxx_pattern_ops yoki C collation ekanini aytadi."
  - q: "text_pattern_ops indeksi yaratildi. U qaysi so'rovga yaramaydi?"
    options:
      - "WHERE name LIKE 'abc%' (prefiks bo'yicha qidiruv)"
      - "WHERE name = 'abcdef' (to'liq qiymat tengligi)"
      - "WHERE name >= 'abc' AND name < 'abd' ORDER BY name"
      - "WHERE name ~ '^abc' (boshiga bog'langan regex)"
    answer: 2
    explain: "Pattern ops indeksi qiymatlarni belgi-belgi solishtiradi va locale tartibini bilmaydi, shuning uchun < <= > >= va ORDER BY uchun oddiy opclass'li indeks kerak. Hujjatga ko'ra tenglik so'rovlari pattern_ops indeksidan foydalana oladi. Laboratoriyada ikkala indeks yonma-yon turdi va planner so'rov turiga qarab mosini tanladi."
  - q: "Katalogda WHERE title ILIKE '%cde%' so'rovi jadvalni to'liq skanerlaydi. Qaysi indeks uni tezlashtiradi?"
    options:
      - "title ustida oddiy B-tree, C collation bilan"
      - "title ustida text_pattern_ops bilan B-tree"
      - "title ustida hash indeks, tenglik opclass'i"
      - "title ustida gin_trgm_ops bilan GIN (pg_trgm)"
    answer: 3
    explain: "B-tree va hash chap-langarli bo'lmagan pattern'ni (boshida % bor) qidira olmaydi. pg_trgm trigram'larni indekslaydi va LIKE, ILIKE hamda regex uchun to'liq indeks qidiruvi beradi: pattern boshida % bo'lishi to'sqinlik qilmaydi. Laboratoriyada Seq Scan 319 buffer, trigram indeksi 124 buffer sarfladi."
  - q: "gin_trgm_ops indeksi bor. WHERE title ILIKE '%cd%' (ikki harf) so'rovi nima uchun indeksdan foydalanmadi?"
    options:
      - "Ikki harfdan trigram chiqmaydi, indeksda qidiradigan kalit yo'q"
      - "ILIKE indeksni ishlatmaydi: gin_trgm_ops LIKE uchun mo'ljallangan"
      - "gin_trgm_ops to'liq so'zlarni saqlaydi, 'cd' esa alohida so'z emas"
      - "Pattern kichik harfda yozilgan, trigramlar esa katta harfda saqlanadi"
    answer: 0
    explain: "Trigram uch ketma-ket belgi. Ikki belgi kalit hosil qilmaydi, hujjatga ko'ra trigram'siz pattern to'liq indeks skaneriga aylanadi, planner esa jadvalni to'liq skanerlashni afzal ko'radi. Laboratoriyada '%cde%' Bitmap Index Scan bilan, '%cd%' esa Seq Scan bilan bajarildi."
  - q: "Foydalanuvchi 'postgress' deb yozdi va 'postgres' yozuvini topish kerak. pg_trgm'ning qaysi vositasi bu uchun mos?"
    options:
      - "title = 'postgress' sharti: B-tree eng yaqin qiymatni o'zi topib beradi"
      - "pg_trgm'ning % similarity operatori yoki <-> masofa bo'yicha tartiblash"
      - "ORDER BY length(title): uzunligi yaqin yozuvlar o'xshash deb olinadi"
      - "Full-text search: to_tsquery imlo xatosi bor so'zni o'zi to'g'rilaydi"
    answer: 1
    explain: "Similarity ikki matnning umumiy trigram'lari ulushini sanaydi, % operatori esa similarity pg_trgm.similarity_threshold dan (standart 0.3) katta bo'lsa rost beradi. KNN tartiblash (title <-> 'matn') faqat GiST bilan indeksdan olinadi, GIN esa bu tartiblashni qo'llamaydi."
  - q: "Operatsion tizim yangi major versiyaga yangilandi va glibc collation'lari o'zgardi. Sizning indekslaringizga nima bo'lishi mumkin?"
    options:
      - "Hech narsa: indeks saralash tartibini o'zida saqlaydi, collation'ga bog'liq emas"
      - "Glibc yangilanganda PostgreSQL matn indekslarini o'chirib, qaytadan quradi"
      - "Indeks tartibi yangi qoidalarga mos kelmay qoladi: uni REINDEX qilish kerak"
      - "UNIQUE indekslar buziladi, oddiy indekslar esa tartibni o'zi moslab oladi"
    answer: 2
    explain: "Hujjatga ko'ra collation ta'rifi o'zgarishi indekslarni buzishi mumkin, chunki tizim saqlangan obyektlar ma'lum tartibda deb hisoblaydi. Bunday holda collation'ga bog'liq obyektlarni REINDEX bilan qayta qurish kerak, so'ng ALTER COLLATION ... REFRESH VERSION versiyani yangilaydi (bu buyruq qayta qurish to'g'ri bajarilganini tekshirmaydi)."
  - q: "Bazaning collation'i C. text ustidagi oddiy B-tree indeks LIKE 'abc%' ni bajara oladimi?"
    options:
      - "Ha: C collation'da tartib bayt bo'yicha, pattern_ops kerak emas"
      - "Yo'q: LIKE uchun istalgan collation'da text_pattern_ops kerak"
      - "Ha, lekin ustun turi varchar bo'lsa, text ustunida esa yo'q"
      - "Yo'q: buning uchun C emas, ICU collation'li indeks kerak bo'ladi"
    answer: 0
    explain: "Hujjat: C locale'dan foydalansangiz xxx_pattern_ops kerak emas, chunki oddiy opclass'li indeks C locale'da pattern-matching so'rovlar uchun yaraydi. Shu sababli kamdan-kam hollarda C collation'li alohida indeks (name COLLATE \"C\") ham yechim bo'ladi."
task:
  title: "Prefiks va qism-qator qidiruvi uchun indekslar"
  prompt: |
    `members` jadvalida `name` ustuni ICU collation'da (`und-x-icu`) va unda faqat oddiy B-tree indeks bor. `name LIKE 'abc%'` (prefiks) va `name ILIKE '%cde%'` (qism-qator) so'rovlari jadvalni to'liq skanerlaydi.

    Vazifa: ikki indeks yarating. Prefiks qidiruvi uchun `text_pattern_ops` opclass'li B-tree, qism-qator qidiruvi uchun `gin_trgm_ops` opclass'li GIN indeks. Mavjud oddiy `members_name` indeksi (ORDER BY va diapazon uchun) qolsin. Tekshiruv ikkala so'rov rejasini ham tekshiradi.
  lang: sql
  starter: |
    create extension pg_trgm;
    create table members (id int, name text collate "und-x-icu");
    insert into members
    select i, translate(left(md5(i::text), 10), '0123456789', 'ghijklmnop')
    from generate_series(1, 30000) i;
    create index members_name on members (name);

    -- Shu yerdan pastga yozing: ikkita yangi indeks yarating, so'ng analyze.

    explain (costs off) select * from members where name like 'abc%';
  solution: |
    create extension pg_trgm;
    create table members (id int, name text collate "und-x-icu");
    insert into members
    select i, translate(left(md5(i::text), 10), '0123456789', 'ghijklmnop')
    from generate_series(1, 30000) i;
    create index members_name on members (name);

    -- Shu yerdan pastga yozing: ikkita yangi indeks yarating, so'ng analyze.
    create index members_name_pat on members (name text_pattern_ops);
    create index members_name_trgm on members using gin (name gin_trgm_ops);
    analyze members;

    explain (costs off) select * from members where name like 'abc%';
  solutionNotes: |
    - Non-C collation'da (bu yerda `und-x-icu`) oddiy B-tree indeks `LIKE 'abc%'` ni diapazonga aylantira olmaydi. `text_pattern_ops` belgi-belgi tartib bilan indeks quradi va prefiks qidiruvi `name ~>=~ 'abc' AND name ~<~ 'abd'` diapazoniga aylanadi.
    - `ILIKE '%cde%'` chap-langarli emas, shuning uchun B-tree yaramaydi. `gin_trgm_ops` har qiymatning trigram'larini indekslaydi va `%cde%` ning trigram'larini qidiradi.
    - `members_name` ni o'chirmang: `ORDER BY name`, `=` va `<`, `>` so'rovlari uchun oddiy opclass kerak, `text_pattern_ops` ularga yaramaydi.
    - `analyze` planner'ga yangi indekslar uchun statistika beradi. Productionda katta jadvalda har ikkala indeksni `CREATE INDEX CONCURRENTLY` bilan quring (47-darsda).
    - `'%cd%'` kabi ikki harfli pattern'da trigram yo'q, shuning uchun GIN indeksi uni tezlashtirmaydi.
  checklist:
    - "members(name) ustida text_pattern_ops opclass'li B-tree indeks bor"
    - "members(name) ustida gin_trgm_ops opclass'li GIN indeks bor"
    - "oddiy members_name indeksi saqlangan"
    - "LIKE 'abc%' so'rovi indeksdan foydalanadi"
    - "ILIKE '%cde%' so'rovi indeksdan foydalanadi"
    - "jadvaldagi 30000 qator saqlangan"
---

## Muammo

Foydalanuvchi ro'yxatida qidiruv oynasi bor. Backend ikki so'rov yuboradi: `WHERE name LIKE 'Ab%'` (kirita boshlagan harflar bo'yicha) va `WHERE name ILIKE '%ali%'` (ismning ixtiyoriy joyi bo'yicha). `name` ustida indeks bor, lekin ikkala so'rov ham jadvalni to'liq skanerlaydi, 3 million qatorda esa har bosish sekundlarga cho'zilmoqda. Dasturchi "indeks bor-ku" deydi, DBA esa bazaning `en_US.UTF-8` locale'da yaratilganini ko'radi.

Matn indekslari boshqa turlardan farq qiladi: ularda tartib faqat qiymatlarning o'ziga emas, collation (saralash qoidalari) ga ham bog'liq. B-tree matnni collation tartibida saqlaydi, hujjat esa non-C locale'da oddiy indeks `LIKE` uchun ishlatilmasligini ochiq aytadi. Chap-langarli bo'lmagan qidiruvlar (`%ali%`) uchun B-tree umuman yaramaydi. Bu darsda uchta narsa: collation indeks tartibini qanday belgilashini, prefiks qidiruvi uchun `text_pattern_ops` va C collation yo'llarini, qism-qator qidiruvi uchun `pg_trgm` ni ko'ramiz. B-tree tuzilishi 37-38 darslarda, ifodali indekslar 42-darsda, GIN 44-darsda.

## Asosiy g'oya

### Collation indeks tartibini belgilaydi

Collation matn qiymatlarini solishtirish qoidasi. `C` collation baytlarni ketma-ket solishtiradi: katta harflar kichiklardan oldin keladi. ICU kabi tilga mos collation'lar esa harflarni inson kutgan tartibda joylashtiradi, registr va diakritiklarga e'tibor kam. Laboratoriyada ikkalasini bir xil beshta qiymatda taqqoslaymiz.

```pg run
select 'a' < 'B' collate "C" as c_collation, 'a' < 'B' collate "und-x-icu" as icu_collation;
select string_agg(x, ' ' order by x collate "C") as c_order,
       string_agg(x, ' ' order by x collate "und-x-icu") as icu_order
from unnest(array['b', 'A', 'a', 'B', 'ä']) x;
select datname, datcollate, datctype from pg_database where datname = current_database();
```

```text
 c_collation | icu_collation
-------------+---------------
 f           | t
(1 row)

 c_order   | icu_order
-----------+-----------
 A B a b ä | a A ä b B
(1 row)

 datname  | datcollate | datctype
----------+------------+----------
 postgres | C          | C.UTF-8
(1 row)
```

`'a' < 'B'` C collation'da yolg'on (chunki `B` ning bayti `a` nikidan kichik), ICU'da esa rost. Saralash: C tartibi `A B a b ä`, ICU tartibi `a A ä b B`. Laboratoriya bazasi C collation'da yaratilgan, shuning uchun keyingi misollarda ICU collation'ni ustun darajasida aniq beramiz (`name text collate "und-x-icu"`). Productionda esa ko'pincha bazaning o'zi `en_US.UTF-8` yoki ICU locale'da bo'ladi.

B-tree indeks o'z tartibini indeks yaratilganda collation bilan belgilaydi. Shuning uchun so'rovdagi collation indeksnikiga mos kelmasa, indeks ishlatilmaydi. Bundan ikki amaliy qoida kelib chiqadi: (1) `ORDER BY name` va `=` ustun collation'ining indeksidan foydalanadi, (2) prefiks `LIKE` uchun tartib bayt bo'yicha bo'lishi kerak.

### LIKE 'abc%' va text_pattern_ops

Prefiks qidiruvini planner `name >= 'abc' AND name < 'abd'` diapazoniga aylantiradi va B-tree'da uni qidiradi. Bu faqat 'abc' bilan boshlanadigan hamma qiymatlar indeksda ketma-ket turganda to'g'ri. C collation'da shunday. ICU kabi collation'da esa tartib bayt bo'yicha emas, shuning uchun aylantirish noto'g'ri va planner uni qilmaydi.

Yechim ikki xil. Birinchisi: `text_pattern_ops` (yoki `varchar_pattern_ops`, `bpchar_pattern_ops`) opclass'li indeks: u qiymatlarni belgi-belgi solishtiradi. Ikkinchisi: indeksni `COLLATE "C"` bilan qurish. Quyida ICU ustunda hammasini ketma-ket sinaymiz va `EXPLAIN` bilan rejalarni ko'ramiz.

```pg run
create table w (id int, name text collate "und-x-icu");
insert into w select i, md5(i::text) from generate_series(1, 50000) i;
create index w_name on w (name);
analyze w;
explain (costs off) select * from w where name like 'abc%';
explain (costs off) select * from w where name = 'abcdef';
create index w_name_pat on w (name text_pattern_ops);
analyze w;
explain (costs off) select * from w where name like 'abc%';
explain (costs off) select * from w where name >= 'abc' and name < 'abd';
explain (costs off) select * from w order by name limit 3;
explain (costs off) select * from w where name like '%abc%';
select pg_relation_size('w_name') / 8192 as plain_pages, pg_relation_size('w_name_pat') / 8192 as pattern_pages;
```

```text
Seq Scan on w
  Filter: (name ~~ 'abc%'::text)

Index Scan using w_name on w
  Index Cond: (name = 'abcdef'::text)

Index Scan using w_name_pat on w
  Index Cond: ((name ~>=~ 'abc'::text) AND (name ~<~ 'abd'::text))
  Filter: (name ~~ 'abc%'::text)

Bitmap Heap Scan on w
  Recheck Cond: ((name >= 'abc'::text) AND (name < 'abd'::text))
  ->  Bitmap Index Scan on w_name
        Index Cond: ((name >= 'abc'::text) AND (name < 'abd'::text))

Limit
  ->  Index Scan using w_name on w

Seq Scan on w
  Filter: (name ~~ '%abc%'::text)

 plain_pages | pattern_pages
-------------+---------------
 364         | 364
(1 row)
```

Natija: oddiy indeks bilan `LIKE 'abc%'` Seq Scan, tenglik esa `w_name` bilan Index Scan. `w_name_pat` qo'shilgach prefiks so'rovi unga o'tdi (Index Cond `~>=~` va `~<~` operatorlari: belgi-belgi solishtirish). Diapazon va `ORDER BY` esa oddiy `w_name` ni ishlatadi, chunki pattern_ops indeksi ularni bajara olmaydi. Wildcard boshida bo'lgan `%abc%` hali ham Seq Scan. Ikkala indeks bir xil hajmda (364 sahifa), demak pattern_ops indeksi qo'shimcha xarajat sifatida yana shuncha joy va yozuv narxini oladi (48-darsda).

C collation yo'li ham bor: `CREATE INDEX ON w (name COLLATE "C")`. Bunday indeks faqat so'rovda ham `COLLATE "C"` yozilsa ishlaydi. Pattern_ops'dan farqi: C collation'li indeks `<`, `>` va `ORDER BY` ni ham C tartibida bajaradi, lekin bu tartib foydalanuvchi kutganidan farq qilishi mumkin. Agar butun baza C locale'da bo'lsa, hujjatga ko'ra pattern_ops umuman kerak emas.

## Chuqurroq: pg_trgm va collation xavflari

### Trigram nima

`'%ali%'` yoki `ILIKE` kabi chap-langarli bo'lmagan pattern'ni B-tree bajara olmaydi: indeksda "o'rtadagi qism" bo'yicha tartib yo'q. `pg_trgm` bu muammoni boshqacha hal qiladi: matnni uch ketma-ket belgidan iborat bo'laklarga (trigram) ajratadi va ularni indekslaydi. Hujjatga ko'ra har so'z oldiga ikkita, orqasiga bitta bo'sh joy qo'yilib trigram'lar olinadi, alfanumerik bo'lmagan belgilar e'tiborga olinmaydi.

```pg run
create extension pg_trgm;
select show_trgm('ofhkekf') as trigrams;
select similarity('ofhkeklf tcvzdcqu', 'ofhkekl tcvzdcqu') as sim_full,
       word_similarity('ofhkekf', 'ofhkeklf tcvzdcqu') as word_sim,
       show_limit() as threshold;
```

```text
 trigrams
-----------------------------------------
 {"  o"," of",ekf,fhk,hke,kek,"kf ",ofh}
(1 row)

 sim_full   | word_sim | threshold
------------+----------+-----------
 0.84210527 | 0.75     | 0.3
(1 row)
```

`ofhkekf` uchun sakkiz trigram chiqdi: ikkita bosh (`  o`, ` of`), `ofh`, `fhk`, `hke`, `kek`, `ekf` va oxirgi `kf `. `similarity` ikki matnning umumiy trigram'lar ulushini beradi (0 dan 1 gacha), `word_similarity` esa birinchi matnni ikkinchisining ichidagi so'zlar bilan solishtiradi. `%` operatori `similarity` ni chegara bilan solishtiradi: `pg_trgm.similarity_threshold`, standart qiymat 0.3 (laboratoriyada `show_limit()` ham 0.3 berdi). So'z bo'yicha variant `<%` va `word_similarity_threshold` bilan ishlaydi.

### Indeks bilan

Trigram indeksi ikki xil: `gin_trgm_ops` (GIN) va `gist_trgm_ops` (GiST). Ikkalasi `LIKE`, `ILIKE`, `~`, `~*` va `%` operatorlarini qo'llaydi. Quyida 50 000 qatorli jadvalda `ILIKE '%cde%'` ni indekssiz va GIN bilan taqqoslaymiz, so'ng qisqa pattern va regex'ni ko'ramiz.

```pg run
create extension pg_trgm;
create table p (id int, title text);
insert into p select i, translate(left(md5(i::text), 8), '0123456789', 'ghijklmnop') || ' ' || translate(substr(md5((i * 3)::text), 1, 8), '0123456789', 'qrstuvwxyz') from generate_series(1, 50000) i;
vacuum analyze p;
explain (analyze, buffers, costs off, timing off, summary off) select * from p where title ilike '%cde%';
create index p_trgm on p using gin (title gin_trgm_ops);
analyze p;
explain (analyze, buffers, costs off, timing off, summary off) select * from p where title ilike '%cde%';
explain (costs off) select * from p where title ilike '%cd%';
explain (costs off) select * from p where title ~* 'cde.*rs';
select pg_relation_size('p') / 8192 as heap_pages, pg_relation_size('p_trgm') / 8192 as gin_pages;
```

```text
Seq Scan on p (actual rows=149.00 loops=1)
  Filter: (title ~~* '%cde%'::text)
  Rows Removed by Filter: 49851
  Buffers: shared hit=319
Planning:
  Buffers: shared hit=10

Bitmap Heap Scan on p (actual rows=149.00 loops=1)
  Recheck Cond: (title ~~* '%cde%'::text)
  Heap Blocks: exact=120
  Buffers: shared hit=124
  ->  Bitmap Index Scan on p_trgm (actual rows=149.00 loops=1)
        Index Cond: (title ~~* '%cde%'::text)
        Index Searches: 1
        Buffers: shared hit=4
Planning:
  Buffers: shared hit=25

Seq Scan on p
  Filter: (title ~~* '%cd%'::text)

Bitmap Heap Scan on p
  Recheck Cond: (title ~* 'cde.*rs'::text)
  ->  Bitmap Index Scan on p_trgm
        Index Cond: (title ~* 'cde.*rs'::text)

 heap_pages | gin_pages
------------+-----------
 319        | 461
(1 row)
```

Indekssiz `ILIKE '%cde%'` Seq Scan: 319 buffer (jadvalning hamma sahifasi) va 49 851 qator filtrdan o'tmadi. GIN indeksi bilan Bitmap Heap Scan 124 buffer sarfladi (4 tasi indeks sahifalari, qolgani jadval sahifalari), 149 mos qator. Ikki harfli `%cd%` yana Seq Scan: trigram yo'q, indeks kalit topa olmaydi. Hujjat shuni aytadi: pattern'da qanchalik ko'p trigram bo'lsa, qidiruv shunchalik samarali, trigram'siz pattern esa to'liq indeks skaneriga aylanadi. Regex (`~*`) ham trigram'larni undan olib ishlatadi. Indeks hajmi esa katta: bu yerda GIN 461 sahifa, jadvalning o'zi 319 sahifa.

### GIN yoki GiST

Farq ikkita asosiy. GIN indeksi odatda qidiruvda tezroq va yangilashda sekinroq (pending list, 44-darsda), GiST kichikroq yangilash narxi bilan. Bizning jadvalda GIN 461 sahifa, GiST esa undan ancha katta edi (730 sahifa atrofida; aniq son qurilishga qarab biroz farq qiladi). Ikkinchi farq tartiblash: `ORDER BY title <-> 'matn'` (trigram masofa, KNN) faqat GiST'dan indeks bilan olinadi (45-darsda KNN), GIN buni qo'llamaydi. Umumiy tomon: `%`, `LIKE`, `ILIKE` va regex'ni ikkalasi ham indeksdan bajaradi.

```pg run
create extension pg_trgm;
create table p (id int, title text);
insert into p select i, translate(left(md5(i::text), 8), '0123456789', 'ghijklmnop') || ' ' || translate(substr(md5((i * 3)::text), 1, 8), '0123456789', 'qrstuvwxyz') from generate_series(1, 50000) i;
create index p_gin on p using gin (title gin_trgm_ops);
create index p_gist on p using gist (title gist_trgm_ops);
analyze p;
select pg_relation_size('p_gin') / 8192 as gin_pages, pg_relation_size('p_gist') > pg_relation_size('p_gin') as gist_katta;
select id, title, round(similarity(title, 'ofhkekl tcvzdcqu')::numeric, 3) as sim
from p where title % 'ofhkekl tcvzdcqu' order by title <-> 'ofhkekl tcvzdcqu' limit 3;
explain (costs off) select id from p where title % 'ofhkekl tcvzdcqu' order by title <-> 'ofhkekl tcvzdcqu' limit 3;
drop index p_gist;
explain (costs off) select id from p where title % 'ofhkekl tcvzdcqu' order by title <-> 'ofhkekl tcvzdcqu' limit 3;
```

```text
 gin_pages | gist_katta
-----------+------------
 461       | t
(1 row)

 id | title             | sim
----+-------------------+-------
 7  | ofhkeklf tcvzdcqu | 0.842
(1 row)

Limit
  ->  Index Scan using p_gist on p
        Index Cond: (title % 'ofhkekl tcvzdcqu'::text)
        Order By: (title <-> 'ofhkekl tcvzdcqu'::text)

Limit
  ->  Sort
        Sort Key: ((title <-> 'ofhkekl tcvzdcqu'::text))
        ->  Bitmap Heap Scan on p
              Recheck Cond: (title % 'ofhkekl tcvzdcqu'::text)
              ->  Bitmap Index Scan on p_gin
                    Index Cond: (title % 'ofhkekl tcvzdcqu'::text)
```

Imlo xatosi bilan yozilgan `'ofhkekl tcvzdcqu'` uchun 0.842 o'xshashlikdagi yozuv topildi. Ikkala indeks ham bor bo'lganda planner GiST'ni tanladi: `Order By: (title <-> ...)` indeksdan to'g'ridan-to'g'ri keladi. GiST o'chirilgach GIN bilan `%` sharti indeksdan ishlaydi, tartiblash esa alohida Sort bilan bajariladi.

### Katta-kichik harfga bog'liq bo'lmagan qidiruv

`ILIKE '%ali%'` uchun trigram indeksi yetarli, chunki pg_trgm hujjatga ko'ra standart yig'ilishda katta-kichik harfni farqlamaydi. Prefiks yoki aniq tenglik esa boshqacha: `lower(email) = 'a@x.uz'` uchun `lower(email)` ustida ifodali indeks yaratiladi (42-darsda), prefiks uchun esa `lower(name) text_pattern_ops` shaklidagi indeks va so'rovda `lower(name) LIKE 'ab%'`. Muhim qoida: so'rovdagi ifoda indeksdagi ifoda bilan harfma-harf mos bo'lishi kerak. Nondeterministic collation (`CREATE COLLATION ... deterministic = false`) ham registrni bekor qila oladi, lekin hujjat uning narxini aytadi: sekinroq, B-tree deduplikatsiyasi ishlamaydi va ayrim pattern-matching amallari mumkin emas. Shu sabab ko'p jamoalar `lower()` ifodali indeks yoki trigram bilan cheklanadi.

### Collation versiyasi va buzilgan indekslar

Matn indeksi collation qoidalariga tayanadi. Qoidalar o'zgarsa (operatsion tizimning glibc yoki ICU major yangilanishi, `pg_upgrade` bilan yangi ICU), indeksdagi tartib yangi qoidalar bilan mos kelmay qoladi. Hujjat buni aniq aytadi: collation ta'rifining o'zgarishi indekslarning buzilishiga olib kelishi mumkin. Collation obyekti yaratilganda uning versiyasi katalogda saqlanadi, ishlatilganda joriy versiya bilan solishtiriladi va mos kelmasa ogohlantirish chiqadi. To'g'ri tartib: collation'ga bog'liq barcha obyektlarni `REINDEX` bilan qayta qurish, so'ng `ALTER COLLATION ... REFRESH VERSION`. Oxirgi buyruq faqat versiya yozuvini yangilaydi va hammasi to'g'ri qayta qurilganini tekshirmaydi. Shu sababli OS yangilashdan keyin `amcheck` (81-darsda) bilan indekslarni tekshirish foydali. Baza yaratilgandan keyin `LC_COLLATE` ni o'zgartirib bo'lmaydi, chunki bu indekslarni buzgan bo'lardi.

## Misol: matn qidiruvi uchun indekslar

Yuqorida to'rtta laboratoriya bajarildi: collation tartibi, pattern_ops, trigram va GIN bilan GiST taqqoslash. Endi o'zingiz: `members` jadvalida `name` ICU collation'da va faqat oddiy indeks bor. Ikkita so'rov (`LIKE 'abc%'` va `ILIKE '%cde%'`) uchun indekslarni yarating.

```pg run
create extension pg_trgm;
create table members (id int, name text collate "und-x-icu");
insert into members
select i, translate(left(md5(i::text), 10), '0123456789', 'ghijklmnop')
from generate_series(1, 30000) i;
create index members_name on members (name);

-- Shu yerdan pastga yozing: ikkita yangi indeks yarating, so'ng analyze.

explain (costs off) select * from members where name like 'abc%';
```

```pg test
select 'text_pattern_ops opclass''li B-tree indeks bor' as test,
       exists (select 1 from pg_index i
               join pg_opclass o on o.oid = any (i.indclass::oid[])
               where i.indrelid = 'members'::regclass and o.opcname = 'text_pattern_ops') as ok;
select 'gin_trgm_ops opclass''li GIN indeks bor' as test,
       exists (select 1 from pg_index i
               join pg_opclass o on o.oid = any (i.indclass::oid[])
               join pg_class c on c.oid = i.indexrelid
               join pg_am a on a.oid = c.relam
               where i.indrelid = 'members'::regclass and o.opcname = 'gin_trgm_ops' and a.amname = 'gin') as ok;
select 'oddiy members_name indeksi saqlangan' as test,
       to_regclass('members_name') is not null as ok;
create function mem_plan(q text) returns text language plpgsql as $f$
declare j jsonb;
begin
  execute 'explain (costs off, format json) ' || q into j;
  return j -> 0 -> 'Plan' ->> 'Node Type';
end $f$;
select 'LIKE ''abc%'' so''rovi indeksdan foydalanadi' as test,
       mem_plan('select * from members where name like ''abc%''') in ('Index Scan', 'Bitmap Heap Scan') as ok;
select 'ILIKE ''%cde%'' so''rovi indeksdan foydalanadi' as test,
       mem_plan('select * from members where name ilike ''%cde%''') = 'Bitmap Heap Scan' as ok;
select 'jadvaldagi 30000 qator saqlangan' as test,
       (select count(*) from members) = 30000 as ok;
```

## Qachon qo'llamaslik kerak

- Baza C locale'da bo'lsa, `text_pattern_ops` kerak emas: oddiy indeks prefiks qidiruviga yaraydi. Ikkita indeks saqlash behuda yozuv narxi.
- Kichik jadvalda trigram indeksi ortiqcha: Seq Scan yetarli tez, GIN esa hajm va yozuv narxi qo'shadi (48-darsda).
- Qisqa pattern'lar (ikki harf va undan kam) uchun trigram indeks yordam bermaydi: foydalanuvchi interfeysida eng kam uzunlikni talab qiling.
- Aniq prefiks yoki tenglik uchun trigram indeksi kerak emas: `text_pattern_ops` B-tree kichikroq va tezroq. Hujjat ham trigram indekslari tenglik uchun B-tree'dek samarali bo'lmasligini ta'kidlaydi.
- Katta-kichik harfga bog'liq bo'lmagan tenglik (`email`) uchun `ILIKE` emas, `lower(email)` ustidagi ifodali indeks yoki unique ifodali indeks (42-darsda). Nondeterministic collation'ni hujjat ham faqat zarur bo'lganda ishlatishni tavsiya qiladi: u sekinroq, B-tree deduplikatsiyasini o'chiradi va ba'zi pattern-matching amallarini cheklaydi.
- To'liq matn qidiruvi (so'zlar, morfologiya, ranking) uchun trigram emas, full-text search (`tsvector`, GIN) ishlating (44-darsda). Trigram imlo xatolari va qism-qator uchun.
- Collation'ni "ehtiyot uchun" non-C qilib qo'ymang: hujjatga ko'ra u simvol bilan ishlashni sekinlashtiradi va oddiy indekslarni `LIKE` dan ajratadi. Locale faqat haqiqatan kerak bo'lganda.

## Production'da

- Locale qarorini baza yaratishda qiling: keyin `LC_COLLATE` ni o'zgartirib bo'lmaydi. Ko'p ilovalar uchun ustun darajasida aniq collation va kerakli indekslar yetarli.
- Prefiks qidiruvi bor hamma matn ustunlarini tekshiring: `EXPLAIN` da `Index Cond: (name ~>=~ ...)` ko'rinishi pattern_ops ishlayotganini bildiradi. Non-C bazada bu indeks yo'q bo'lsa, `LIKE 'x%'` jim Seq Scan bo'ladi.
- Ham oddiy, ham pattern_ops indeks kerak bo'lsa (diapazon va prefiks), ikkalasini yarating va qo'shimcha hajmni hisoblang.
- Trigram: `CREATE EXTENSION pg_trgm`, so'ng `CREATE INDEX CONCURRENTLY ... USING gin (col gin_trgm_ops)` (47-darsda). Katta jadvalda qurish xotira va vaqt talab qiladi (`maintenance_work_mem`).
- GIN trigram indeksida yozuv narxi yuqori: tez-tez yangilanadigan ustun ustida pending list va `fastupdate` ni 44-darsdagidek hisobga oling.
- `pg_trgm.similarity_threshold` ni sessiya yoki tranzaksiya darajasida `SET LOCAL` bilan o'rnating, global qiymatni emas: `%` operatorining natijasi unga bog'liq.
- OS yoki ICU yangilashdan oldin collation versiyalarini (`pg_collation`, `pg_database` dagi versiya) tekshiring, keyin `REINDEX` rejasini tuzing. Yangilashdan keyin `amcheck` bilan indekslarni tekshiring (81-darsda).
- Imlo xatosiga bardoshli qidiruv uchun natijalarni `similarity` bo'yicha tartiblab, `LIMIT` bilan cheklang. KNN kerak bo'lsa GiST indeksini tanlang.

## Xulosa

- B-tree matn tartibi collation'ga bog'liq: non-C collation'da oddiy indeks `LIKE 'abc%'` ni bajara olmaydi (laboratoriyada Seq Scan), chunki prefiks diapazonga aylanmaydi.
- `text_pattern_ops` (`varchar_pattern_ops`, `bpchar_pattern_ops`) prefiks `LIKE` va tenglikni tezlashtiradi, lekin `<`, `>` va `ORDER BY` uchun oddiy indeks ham kerak. C locale'da pattern_ops kerak emas.
- `'%abc%'` va `ILIKE` uchun `pg_trgm`: `gin_trgm_ops` yoki `gist_trgm_ops`. Laboratoriyada GIN bilan 319 buffer o'rniga 124.
- Pattern'da kamida uch belgi bo'lishi kerak: trigram'siz pattern indeksdan foydalanmaydi.
- Similarity (`%`, `<->`, `word_similarity`) imlo xatolarini topadi; threshold standart 0.3; KNN tartiblash faqat GiST bilan indeksdan keladi.
- Collation versiyasi o'zgarsa indekslar buziladi: `REINDEX`, so'ng `ALTER COLLATION ... REFRESH VERSION`.
