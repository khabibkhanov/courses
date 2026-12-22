---
n: 48
slug: indeks-narxi
title: "Indeks narxi: write amplification, ishlatilmaydigan indekslar va bloat"
summary: "Har indeks har INSERT, DELETE va indeks ustini o'zgartiradigan UPDATE'da qo'shimcha ish qiladi (write amplification). HOT update indekslarga tegmaydi, BRIN esa uni bloklamaydi. pg_stat_user_indexes bilan ishlatilmaydigan indekslarni topish (idx_scan, last_idx_scan va ehtiyot choralari), takrorlanuvchi va prefiks indekslar, UPDATE oqimidan indeks bloat'i va REINDEX bilan qaytarish."
duration: 50
sources:
  - id: pg-monitoring
    note: "Monitoring statistics bobi: pg_stat_all_indexes va pg_stat_user_indexes (idx_scan, last_idx_scan, idx_tup_read, idx_tup_fetch), statistika hisoblagichlari noto'g'ri yopilishdan keyin nolga tushishi, bir qidiruvda bir necha idx_scan o'sishi"
  - id: pg-hot
    note: "Database Physical Storage bobi, Heap-Only Tuples bo'limi: HOT sharti (indekslangan ustun o'zgarmasligi, sahifada bo'sh joy), BRIN kabi summarizing indekslar istisno; indekslar update'ni sekinlashtirishi haqida indices.sgml gapi"
  - id: winand
    note: "Use The Index, Luke: ortiqcha indekslar va ularning yozuvga ta'siri g'oyasi fon sifatida; bu darsdagi barcha sonlar PostgreSQL 19 laboratoriyasidan olingan"
quiz:
  - q: "orders jadvalida 8 ta indeks bor. Qaysi operatsiya indekslarning hammasiga yozadi?"
    options:
      - "SELECT: o'qilgan qatorlar har bir indeksda qayd etiladi"
      - "VACUUM FREEZE: u yangi qatorlarni indekslarga qo'shadi"
      - "INSERT: u primary key indeksiga yozadi, qolganiga emas"
      - "INSERT: yangi qator har bir indeksga bittadan yozuv qo'shadi"
    answer: 3
    explain: "INSERT yangi qatorning har indekslangan ustuni uchun mos indeksga yozuv qo'shadi. Shuning uchun 8 indeksli jadvalga yozuv 8 ta qo'shimcha B-tree yozuvi demak. Laboratoriyada 4 indeksli jadvalga INSERT 181400 buffer'ni, indekssiz jadvalga 20370 buffer'ni ishlatdi."
  - q: "accounts jadvalida balance ustunida indeks yo'q, status ustunida B-tree indeks bor. UPDATE accounts SET balance = balance + 1 WHERE id = 5 nima uchun odatda arzon bo'ladi?"
    options:
      - "Indekslangan ustun o'zgarmaydi va sahifada joy bo'lsa, update HOT bo'lib qoladi"
      - "UPDATE yangi tuple yaratmaydi, balance qiymati eski qatorning o'zida yoziladi"
      - "balance butun son bo'lgani uchun u qatorda joyida, versiyasiz almashtiriladi"
      - "Indekslar update davomida vaqtincha o'chiriladi va COMMIT'da qayta quriladi"
    answer: 0
    explain: "HOT uchun ikki shart: update jadval indekslari ishlatadigan ustunni (BRIN'dan tashqari) o'zgartirmasligi va eski qator turgan sahifada yangi versiya uchun joy bo'lishi. Shunda yangi versiya shu sahifada qoladi va indekslarga yangi yozuv qo'shilmaydi."
  - q: "pg_stat_user_indexes da idx_scan = 0 ko'rsatilgan indeksni darhol DROP INDEX qilish nima uchun xavfli?"
    options:
      - "Xavfsiz: idx_scan = 0 indeksning serverlarning hech birida kerak emasligini isbotlaydi"
      - "Xavfli emas, chunki primary key bo'lmagan indekslarda idx_scan doim 0 turadi"
      - "Hisoblagich davri va bitta serverni qamraydi, constraint esa scan'siz ham kerak"
      - "DROP INDEX istalgan holatda butun bazadagi so'rovlarni tugaguncha bloklaydi"
    answer: 2
    explain: "Statistika noto'g'ri yopilishdan (crash, immediate shutdown) keyin nolga tushadi, pg_stat_reset bilan ham nollanadi, va har server o'zinikini yuritadi: replikada ishlatiladigan indeks asosiy serverda 0 bo'lishi mumkin. Kuzatuv davri oylik hisobot kabi kam ishlaydigan so'rovlarni qamramasligi ham mumkin. Unique va primary key indekslari esa scan bo'lmasa ham cheklovni ta'minlaydi."
  - q: "Quyidagi indekslardan qaysi biri (city, created) ustidagi indeks mavjud bo'lganda ortiqcha hisoblanadi (odatda)?"
    options:
      - "(created) ustidagi alohida indeks: created unda allaqachon bor"
      - "(city) indeksi: uning qidiruvlarini (city, created) ham bajaradi"
      - "(created, city) indeksi: unda xuddi o'sha ikki ustun turibdi"
      - "city ustidagi UNIQUE indeks: cheklovni (city, created) beradi"
    answer: 1
    explain: "B-tree ko'p ustunli indeksi boshlang'ich ustunlar bo'yicha qidiruvni bajara oladi (40-darsda), shuning uchun (city) indeksi (city, created) ning prefiksi bo'lib, odatda ortiqcha. (created) va (created, city) boshqa tartibda, UNIQUE esa cheklov beradi, shuning uchun ularni avtomatik o'chirib bo'lmaydi."
  - q: "Katta UPDATE oqimidan keyin indeks hajmi 57 sahifadan 221 sahifagacha o'sdi. VACUUM'dan keyin ham 221 qoldi. Nima qilish kerak?"
    options:
      - "Hech narsa: keyingi autovacuum faylni 57 sahifaga qaytaradi"
      - "REINDEX (yozuvlarni bloklamaslik kerak bo'lsa CONCURRENTLY)"
      - "Jadvalni TRUNCATE qilib, qatorlarni zaxiradan qayta yuklash"
      - "pg_stat_reset() chaqirib, indeks hajmini qayta hisoblatish"
    answer: 1
    explain: "VACUUM o'lik indeks yozuvlarini bo'shatadi, lekin yarim bo'sh B-tree sahifalarni birlashtirmaydi va fayl odatda qisqarmaydi. Laboratoriyada REINDEX'dan keyin indeks 57 sahifaga qaytdi. Bloklamaslik kerak bo'lsa REINDEX CONCURRENTLY (47-darsda)."
  - q: "Jadvaldagi status ustida BRIN indeks bor. status ustunini o'zgartiradigan UPDATE HOT bo'ladimi (sahifada joy yetarli deb hisoblang)?"
    options:
      - "Yo'q: indekslangan ustun o'zgarsa, BRIN bo'lsa ham HOT bo'lmaydi"
      - "Ha, lekin fillfactor = 100 bo'lib, sahifa to'liq zichlangan bo'lsa"
      - "Ha, lekin jadvalda primary key bo'lmasa, boshqa hollarda bo'lmaydi"
      - "Ha: BRIN summarizing indeks bo'lgani uchun HOT'ni to'sib qo'ymaydi"
    answer: 3
    explain: "Hujjat HOT shartidan summarizing indekslarni chiqarib tashlaydi, va yadrodagi yagona summarizing metod BRIN. Laboratoriyada BRIN indeksli jadvalda status o'zgargan 1000 update'ning hammasi HOT bo'ldi, B-tree indeksli jadvalda esa 0."
  - q: "Ikkita indeks: CREATE INDEX a ON t (email) va CREATE UNIQUE INDEX b ON t (email). Qaysi birini o'chirish mantiqli?"
    options:
      - "UNIQUE bo'lmagan a ni: b o'sha qidiruvni ham bajaradi, cheklovni ham beradi"
      - "Ikkalasini ham: email qidiruvi uchun planner Seq Scan'ni tanlayveradi"
      - "UNIQUE b ni: unique tekshiruvi qidiruvni sekinlashtiradi, a yetarli"
      - "Hech birini: a qidiruvlarga, b esa cheklovga alohida xizmat qiladi"
    answer: 0
    explain: "Bir xil ustun, opclass va shartli indeksda unique versiya ham qidiruvga, ham cheklovga xizmat qiladi, non-unique nusxa esa faqat yozuv narxini oshiradi. Nusxani CONCURRENTLY bilan o'chirish qisqa lock talab qiladi."
task:
  title: "Takrorlanuvchi va ortiqcha indekslarni tozalash"
  prompt: |
    `users` jadvalida beshta indeks bor: primary key, `email` ustida uchta indeks (ikkitasi oddiy, bittasi UNIQUE) va `city` hamda `(city, created)` ustida indekslar. Ularning bir qismi ortiqcha va faqat yozuvlarni sekinlashtiradi.

    Vazifa: ortiqcha indekslarni o'chiring. UNIQUE `users_email_uq` va primary key qolsin, `(city, created)` indeksi qolsin. `email` ustidagi ikkita oddiy nusxa va `city` ustidagi prefiks indeks o'chirilsin. Natijada jadvalda aynan uchta indeks qolishi, bir xil ta'rifli indekslar bo'lmasligi va qatorlar saqlanishi kerak.
  lang: sql
  starter: |
    create table users (id int primary key, email text not null, city text, created date);
    create index users_email_1 on users (email);
    create index users_email_2 on users (email);
    create unique index users_email_uq on users (email);
    create index users_city on users (city);
    create index users_city_created on users (city, created);
    insert into users
    select i, 'u' || i || '@example.test', 'city' || (i % 20), date '2024-01-01' + (i % 300)
    from generate_series(1, 5000) i;

    -- Shu yerdan pastga yozing: ortiqcha indekslarni o'chiring.

    select indexrelid::regclass as idx, indisunique
    from pg_index where indrelid = 'users'::regclass order by 1::text;
  solution: |
    create table users (id int primary key, email text not null, city text, created date);
    create index users_email_1 on users (email);
    create index users_email_2 on users (email);
    create unique index users_email_uq on users (email);
    create index users_city on users (city);
    create index users_city_created on users (city, created);
    insert into users
    select i, 'u' || i || '@example.test', 'city' || (i % 20), date '2024-01-01' + (i % 300)
    from generate_series(1, 5000) i;

    -- Shu yerdan pastga yozing: ortiqcha indekslarni o'chiring.
    drop index users_email_1;
    drop index users_email_2;
    drop index users_city;

    select indexrelid::regclass as idx, indisunique
    from pg_index where indrelid = 'users'::regclass order by 1::text;
  solutionNotes: |
    - `users_email_1` va `users_email_2` UNIQUE `users_email_uq` bilan bir xil ustun, opclass va shartga ega. UNIQUE versiya qidiruvni ham, cheklovni ham ta'minlaydi, shuning uchun oddiy nusxalar faqat yozuv narxini oshiradi.
    - `users_city` indeksi `(city, created)` ning prefiksi: `city` bo'yicha qidiruvni ko'p ustunli indeks ham bajaradi (40-darsda). Istisno: juda ko'p yozuvli jadvalda faqat `city` bo'yicha tez-tez ishlaydigan so'rov va ancha kichikroq indeks kerak bo'lsa, prefiks indeksni qoldirish mumkin; bu yerda bunday talab yo'q.
    - Productionda `DROP INDEX CONCURRENTLY` ishlating (u tranzaksiya ichida ishlamaydi). Laboratoriyada jadval bo'sh emas, lekin yagona sessiya bo'lgani uchun oddiy `DROP INDEX` yetarli.
    - Primary key va UNIQUE indekslarini "takrorlanuvchi" deb o'chirmang: ular cheklovni ushlab turadi. Cheklov indeksini `DROP INDEX` bilan o'chirib bo'lmaydi, uni `ALTER TABLE ... DROP CONSTRAINT` bilan olib tashlaydi.
  checklist:
    - "users_email_1 va users_email_2 o'chirilgan"
    - "users_city (prefiks indeks) o'chirilgan"
    - "primary key, users_email_uq va users_city_created saqlangan"
    - "jadvalda aynan 3 ta indeks bor va bir xil ta'rifli indekslar yo'q"
    - "jadvaldagi 5000 qator saqlangan"
---

## Muammo

Mijoz tarmog'ining `orders` jadvalida 14 ta indeks bor. Yillar davomida har bir hisobot, har bir "tezlashtirish" uchun yangi indeks qo'shilgan. Endi `INSERT INTO orders` sekinlashgan, jadval 20 GB, indekslarning umumiy hajmi esa undan katta, autovacuum esa indekslarni tozalashga ko'p vaqt sarflaydi. Hech kim qaysi indeks hali kerakligini bilmaydi, shuning uchun hech kim ularni o'chirishga jur'at qilmaydi.

Indeks bepul emas. O'qishni tezlashtirgani uchun u yozishda to'laydi: har yangi qator, har o'chirish va ko'p yangilanishlar har bir indeksga alohida yoziladi. Bundan tashqari, indeks disk va keshda joy egallaydi, vacuum vaqtini oshiradi va replikaga WAL sifatida yetib boradi. Bu darsda indeks narxini o'lchaymiz: yozuv kuchayishini (write amplification), HOT update indekslarni qachon chetlab o'tishini, ishlatilmaydigan va takrorlanuvchi indekslarni qanday topish va xavfsiz o'chirishni, hamda UPDATE oqimidan indeks bloat'ini ko'ramiz. Indeks qurish va qayta qurish 47-darsda, vacuum 29-31 darslarda, bloat'ning umumiy rasmi 33-darsda.

## Asosiy g'oya

### Har indeks har yozuvga qo'shiladi

Jadval yozuvi ikki joyga tushadi: heap sahifasiga va jadvalning har indeksiga. `INSERT` yangi qator uchun har bir indeksga bittadan yozuv qo'shadi. `DELETE` qatorni darhol indeksdan olib tashlamaydi: yozuv `VACUUM` tozalaguncha indeksda qoladi. `UPDATE` esa yangi qator versiyasini yaratadi va ayrim hollarda har bir indeksga yangi yozuv qo'shishga majbur bo'ladi. Bu yig'indi ish yozuv kuchayishi (write amplification) deb ataladi: bitta mantiqiy qator o'zgarishi bir nechta jismoniy yozuvga aylanadi.

Eng sodda o'lchov: bir xil 20 000 qatorni indekssiz jadvalga va to'rtta indeksli jadvalga yozamiz va `EXPLAIN (ANALYZE, BUFFERS)` da bufer faolligini taqqoslaymiz.

```pg run
create table w0 (id int, a int, b int, c text);
create table w4 (id int, a int, b int, c text);
create index w4_id on w4 (id);
create index w4_a on w4 (a);
create index w4_b on w4 (b);
create index w4_c on w4 (c);
explain (analyze, buffers, costs off, timing off, summary off)
insert into w0 select i, i % 100, (i * 7) % 1000, md5(i::text) from generate_series(1, 20000) i;
explain (analyze, buffers, costs off, timing off, summary off)
insert into w4 select i, i % 100, (i * 7) % 1000, md5(i::text) from generate_series(1, 20000) i;
select pg_relation_size('w0') / 8192 as w0_pages, pg_relation_size('w4') / 8192 as w4_pages, pg_indexes_size('w4') / 8192 as w4_index_pages;
select c.relname, pg_relation_size(c.oid) / 8192 as pages
from pg_index i join pg_class c on c.oid = i.indexrelid
where i.indrelid = 'w4'::regclass order by 1;
```

```text
Insert on w0 (actual rows=0.00 loops=1)
  Buffers: shared hit=20370 dirtied=188 written=190
  ->  Function Scan on generate_series i (actual rows=20000.00 loops=1)
Planning:
  Buffers: shared hit=6

Insert on w4 (actual rows=0.00 loops=1)
  Buffers: shared hit=181400 read=4 dirtied=486 written=484
  ->  Function Scan on generate_series i (actual rows=20000.00 loops=1)

 w0_pages | w4_pages | w4_index_pages
----------+----------+----------------
 187      | 187      | 298
(1 row)

 relname | pages
---------+-------
 w4_a    | 21
 w4_b    | 31
 w4_c    | 189
 w4_id   | 57
(4 rows)
```

Indekssiz jadvalga INSERT 20370 buffer'ga tegdi, to'rtta indeksli jadvalga esa 181400 ga, ya'ni bu yerda 8,9 baravar ko'p. Jadvalning o'zi ikkala holatda 187 sahifa, indekslar esa jami 298 sahifa: to'rtta indeks jadvalning o'zidan katta. Eng og'iri `w4_c` (`md5` matni ustida, 189 sahifa): uzun, tasodifiy tartibdagi kalit bo'lgani uchun u jadvalning o'zi kabi katta, va har yangi qator uni tasodifiy joyiga yozadi. Indeks narxi uning ustun turiga ham bog'liq: ko'p uzun va tasodifiy kalitlar B-tree'ni katta qiladi va keshga sig'masligi mumkin.

### HOT: indeksga tegmasdan yangilash

`UPDATE` PostgreSQL'da eski qatorni o'chirib yangisini yozadi (9 va 13-darslarda). Agar har bir indeksga yangi yozuv qo'shish shart bo'lsa, yangilash qimmat. Hujjat bunga qarshi HOT (heap-only tuple) optimizatsiyasini tasvirlaydi. U ikki shart bilan ishlaydi: update jadvaldagi indekslar ishlatadigan hech bir ustunni o'zgartirmasligi (summarizing indekslar, ya'ni BRIN hisobga olinmaydi) va eski qator turgan sahifada yangi versiya uchun joy bo'lishi. Shunda yangi versiya shu sahifada qoladi va hech bir indeksga yangi yozuv qo'shilmaydi (13-darsda). Joy qoldirish uchun jadvalning `fillfactor`'ini kamaytirish mumkin.

HOT ni to'g'ridan-to'g'ri ko'rish mumkin: heap sahifasidagi qator versiyalarida `HEAP_HOT_UPDATED` bayrog'i (`t_infomask2` ning 16384 biti) o'rnatiladi. `pageinspect` bilan ularni sanaymiz. Uch jadval bir xil: primary key va `status` ustida indeks, `fillfactor = 80`; birinchisida `balance` (indekssiz ustun), ikkinchisida `status` (B-tree indeksli ustun) o'zgaradi, uchinchisida `status` indeksi BRIN. Har safar 10 000 qatordan 1000 tasi yangilanadi.

```pg run
create extension pageinspect;
create function hot_count(rel regclass) returns bigint language sql as $$
  select count(*) filter (where (t_infomask2 & 16384) <> 0)
  from generate_series(0, pg_relation_size(rel) / 8192 - 1) p,
       lateral heap_page_items(get_raw_page(rel::text, p::int))
$$;
create table acc_a (id int primary key, balance int, status int) with (fillfactor = 80);
create index acc_a_status on acc_a (status);
create table acc_c (id int primary key, balance int, status int) with (fillfactor = 80);
create index acc_c_status on acc_c using brin (status);
create table acc_d (id int primary key, balance int, status int) with (fillfactor = 80);
create index acc_d_status on acc_d (status);
insert into acc_a select i, 1000, i % 5 from generate_series(1, 10000) i;
insert into acc_c select i, 1000, i % 5 from generate_series(1, 10000) i;
insert into acc_d select i, 1000, i % 5 from generate_series(1, 10000) i;
update acc_a set balance = balance + 1 where id % 10 = 0;
update acc_c set status = status + 1 where id % 10 = 0;
update acc_d set status = status + 1 where id % 10 = 0;
select 'acc_a: balance' as update_of, hot_count('acc_a') as hot_updates
union all select 'acc_c: brin status', hot_count('acc_c')
union all select 'acc_d: btree status', hot_count('acc_d');
select pg_relation_size('acc_a_status') / 8192 as a_status_pages, pg_relation_size('acc_d_status') / 8192 as d_status_pages;
```

```text
 update_of           | hot_updates
---------------------+-------------
 acc_a: balance      | 1000
 acc_c: brin status  | 1000
 acc_d: btree status | 0
(3 rows)

 a_status_pages | d_status_pages
----------------+----------------
 12             | 13
(1 row)
```

Indekssiz `balance` o'zgarganda 1000 update'ning hammasi HOT bo'ldi. B-tree indeksli `status` o'zgarganda esa bitta ham HOT bo'lmadi va har bir yangilangan qator uchun `status` indeksida yangi yozuv paydo bo'ldi: o'sha ma'lumotli ikkala jadvalda `status` indeksi dastlab bir xil edi, HOT bo'lgan `acc_a` da u 12 sahifada qoldi, non-HOT `acc_d` da esa 13 sahifaga o'sdi (primary key indeksi ham yangi versiya uchun yangi yozuv oladi). BRIN indeksli jadvalda esa `status` o'zgargan bo'lsa ham 1000 tasi HOT bo'ldi. Bu hujjatdagi istisnoning isboti: summarizing indeks HOT ni bloklamaydi, u faqat o'z diapazon xulosasini yangilaydi.

Amaliy xulosa: indeks qo'shishdan oldin ustun tez-tez yangilanishini o'ylang. Tez-tez o'zgaradigan ustun (`status`, `updated_at`, hisoblagich) ustidagi B-tree indeks butun jadvalning update'larini non-HOT qiladi, chunki HOT'ni indeks ustuni o'zgarishining o'zi to'xtatadi.

### Indeks bloat'i

Non-HOT update'lar oqimi indekslarni bo'rttiradi. Ko'p marta o'zgarayotgan ustun ustidagi indeksda har o'zgarish yangi yozuv qoldiradi, eskisi esa `VACUUM` tozalaguncha turadi. `VACUUM` o'lik yozuvlarni bo'shatadi, lekin yarim bo'sh B-tree sahifalarni birlashtirmaydi va fayl odatda qisqarmaydi (37-38 darslar).

```pg run
create table ch (id int primary key, k int, pad text);
create index ch_k on ch (k);
insert into ch select i, i, repeat('x', 20) from generate_series(1, 20000) i;
select pg_relation_size('ch_k') / 8192 as k_pages, pg_relation_size('ch') / 8192 as heap_pages;
update ch set k = k + 100000;
update ch set k = k + 100000;
update ch set k = k + 100000;
select pg_relation_size('ch_k') / 8192 as k_pages, pg_relation_size('ch') / 8192 as heap_pages;
vacuum ch;
select pg_relation_size('ch_k') / 8192 as k_pages, pg_relation_size('ch') / 8192 as heap_pages;
reindex index ch_k;
select pg_relation_size('ch_k') / 8192 as k_pages;
```

```text
 k_pages | heap_pages
---------+------------
 57      | 148
(1 row)

 k_pages | heap_pages
---------+------------
 221     | 589
(1 row)

 k_pages | heap_pages
---------+------------
 221     | 589
(1 row)

 k_pages
---------
 57
(1 row)
```

20 000 qator uchun `ch_k` indeksi 57 sahifa edi. Uch marta butun jadvalni yangilagandan keyin u 221 sahifaga o'sdi, jadvalning o'zi esa 148 dan 589 sahifagacha. `VACUUM` ikkalasini ham qisqartirmadi (o'lik joy keyingi yozuvlar uchun qayta ishlatiladi, lekin fayl hajmi o'zgarmaydi). `REINDEX` indeksni 57 sahifaga qaytardi. Bu 47-darsdagi holat (ommaviy o'chirishdan keyin bloat) ning yangilanish varianti.

## Chuqurroq: qaysi indeks ortiqcha

### pg_stat_user_indexes va ishlatilmaydigan indekslar

`pg_stat_user_indexes` har indeks uchun `idx_scan` (indeks bo'yicha qidiruvlar soni), `last_idx_scan` (oxirgi qidiruv vaqti), `idx_tup_read` va `idx_tup_fetch` ni beradi. Klassik so'rov: o'chirishga nomzodlarni hajm bo'yicha tartiblash.

```sql
select s.schemaname, s.relname, s.indexrelname,
       s.idx_scan, s.last_idx_scan,
       pg_size_pretty(pg_relation_size(s.indexrelid)) as size,
       i.indisunique, i.indisprimary
from pg_stat_user_indexes s
join pg_index i on i.indexrelid = s.indexrelid
where s.idx_scan = 0
  and not i.indisunique
order by pg_relation_size(s.indexrelid) desc;
```

Natija real tizimga bog'liq, shuning uchun bu yerda keltirilmagan va laboratoriyada ham statistika hisoblagichlariga tayanmaymiz (ular PGlite'da kechikishi mumkin). Lekin `idx_scan = 0` o'chirish uchun isbot emas, faqat nomzod. Sabablar hujjatdan va tuzilishdan kelib chiqadi:

- Hisoblagichlar noto'g'ri yopilishdan keyin (masalan crash yoki immediate shutdown) nolga tushadi va `pg_stat_reset` bilan ham nollanadi. Nol "hech qachon" emas, "oxirgi nollanishdan beri" degani. `last_idx_scan` ni va statistika boshlangan vaqtni (`pg_stat_database.stats_reset`) birga ko'ring.
- Har server statistikani o'zi yuritadi. Replikada ishlatiladigan indeks asosiy serverda 0 bo'lishi mumkin: hamma replikalarni tekshiring (82-darsda).
- Oylik, choraklik hisobotlar va yillik jarayonlar kuzatish oynasiga tushmasligi mumkin.
- Unique va primary key indekslari scan bo'lmasa ham cheklovni ta'minlaydi: ularni ro'yxatdan chiqarib tashlang.
- `idx_scan` aksincha ham aldaydi: hujjatga ko'ra bitta so'rov bir necha qidiruv qilishi mumkin (massiv yoki `OR` shartlari, B-tree skip scan), va har qidiruv hisoblagichni oshiradi. Shuning uchun `idx_scan` so'rovlar soni emas.
- Tashqi kalit ustunidagi indeks hech qachon `SELECT`'da ishlatilmasligi mumkin, lekin ota jadvaldan o'chirishda bola jadvalni tekshirish uchun kerak. PostgreSQL tashqi kalit ustuniga indeksni o'zi yaratmaydi.

Shuning uchun jarayon: kamida bir to'liq biznes tsikli (oy, ba'zan chorak) hisoblagichlarni to'plang, barcha replikalardan ma'lumotni yig'ing, so'ng nomzodni o'chiring. O'chirishni `DROP INDEX CONCURRENTLY` bilan qiling va indeks ta'rifini (`pg_get_indexdef`) saqlang: kerak bo'lsa `CREATE INDEX CONCURRENTLY` bilan qaytarasiz.

### Takrorlanuvchi va prefiks indekslar

Statistikasiz topiladigan ortiqchalik ham bor: bir xil indekslar. Katalogdan ularni ustun ro'yxati, opclass, collation, tartib, ifoda va shart bo'yicha guruhlab topamiz.

```pg run
create table u (id int primary key, email text, city text, created date);
create index u_email_1 on u (email);
create index u_email_2 on u (email);
create index u_city on u (city);
create index u_city_created on u (city, created);
create unique index u_email_uq on u (email);
select indrelid::regclass as tbl, array_agg(indexrelid::regclass order by indexrelid::regclass::text) as idx
from pg_index
group by indrelid, indkey, indclass, indcollation, indoption, coalesce(indexprs::text, ''), coalesce(indpred::text, '')
having count(*) > 1;
```

```text
 tbl | idx
-----+----------------------------------
 u   | {u_email_1,u_email_2,u_email_uq}
(1 row)
```

So'rov uchta indeksni bir guruhga qo'shdi: `u_email_1`, `u_email_2` va UNIQUE `u_email_uq`. UNIQUE bittasini qoldiramiz: u qidiruvni ham, cheklovni ham beradi, oddiy ikkitasi esa faqat yozuvni sekinlashtiradi. Bu so'rov prefiks indekslarni topmaydi: `u_city` (city) ustuni `(city, created)` ning boshlang'ich qismi, shuning uchun `city` bo'yicha qidiruvni ko'p ustunli indeks ham bajaradi (40-darsda). Prefiks indeks odatda ortiqcha, lekin istisnolar bor: kichik indeks `city` bo'yicha juda ko'p ishlaydigan so'rov uchun keshga yaxshiroq sig'adi, yoki ular turli opclass'da.

### Boshqa xarajatlar

Yozuv kuchayishi indeks narxining faqat bir qismi. Qolganlari:

- Disk va kesh: indekslar `shared_buffers` va OS keshida joy oladi va kerakli sahifalarni siqib chiqaradi.
- `VACUUM` har indeksni skanerlaydi: 14 indeksli jadvalda vacuum 14 ta indeks o'tishini kutadi (29-31 darslar).
- Planner vaqti: ko'p indeks planner'ning variantlarni tekshirishini ko'paytiradi, ayniqsa partitsiyalangan jadvallarda.
- WAL va replikatsiya: har indeks yozuvi WAL yozuvi bo'ladi va replikaga ketadi (82-darsda).
- HOT yo'qotilishi: yuqorida ko'rganimizdek, tez-tez yangilanadigan ustun indeksi butun jadvalning update'larini qimmatlashtiradi.

### Indeks arziydimi: foyda va narxni tarozida o'lchash

Indeks qarori ikki tomonlama: foyda (qaysi so'rovlar tezlashadi va qanchalik tez-tez) va narx (qaysi yozuvlar sekinlashadi, qancha joy ketadi). Jadvalga yozuv kuchli bo'lsa va indeks kam so'rovga xizmat qilsa, narx ustun keladi. Aksincha, bitta tez-tez bajariladigan va qimmat so'rovni sekundlardan millisekundlarga tushiradigan indeks o'nlab kamdan-kam ishlatiladigan indekslardan qimmatroq.

Savollar ketma-ketligi quyidagicha. Birinchi, indeks cheklovni ta'minlayaptimi (primary key, UNIQUE, exclusion)? Unda u ro'yxatdan tashqari. Ikkinchi, u boshqa indeksning aynan nusxasi yoki prefiksimi? Unda ortiqcha. Uchinchi, so'rovni shu indeks tezlashtiradi deb planner tanlayaptimi (`EXPLAIN` da ko'rinadi, 56-darsda)? Yo'q bo'lsa, indeks foydasiz yoki so'rov shakli indeksga mos emas. To'rtinchi, ustun tez-tez yangilanadimi? Unda indeks HOT'ni to'xtatadi va narxi yuqori. Beshinchi, indeks juda katta, lekin so'rovlar uning kichik qismiga tegadimi? Unda partial indeks (42-darsda) bir xil foydani kichik narxda beradi.

Xavfni kamaytirish uchun o'chirishni bosqichma-bosqich qiling: avval staging yoki replikada `EXPLAIN` bilan kerakli so'rovlar rejasini tekshiring, so'ng productionda `DROP INDEX CONCURRENTLY`, keyin bir necha kun `pg_stat_statements` va sekin so'rovlar logini kuzating. Eski ta'rifni saqlab qo'ying: qaytarish `CREATE INDEX CONCURRENTLY` bilan mumkin, lekin katta jadvalda bu soatlar oladi, shuning uchun o'chirishdan oldingi ehtiyotkorlik arzon sug'urta.

## Misol: indeks narxini boshqarish

Dars davomida to'rtta laboratoriya bajarildi: yozuv kuchayishi (181400 va 20370 buffer), HOT (1000, 1000 va 0), UPDATE bloat'i (57, 221, 221, 57) va takrorlanuvchi indekslar. Endi o'zingiz tozalang: quyidagi `users` jadvalida besh indeks bor, ularning bir qismi ortiqcha.

```pg run
create table users (id int primary key, email text not null, city text, created date);
create index users_email_1 on users (email);
create index users_email_2 on users (email);
create unique index users_email_uq on users (email);
create index users_city on users (city);
create index users_city_created on users (city, created);
insert into users
select i, 'u' || i || '@example.test', 'city' || (i % 20), date '2024-01-01' + (i % 300)
from generate_series(1, 5000) i;

-- Shu yerdan pastga yozing: ortiqcha indekslarni o'chiring.

select indexrelid::regclass as idx, indisunique
from pg_index where indrelid = 'users'::regclass order by 1::text;
```

```pg test
select 'users_email_1 va users_email_2 o''chirilgan' as test,
       to_regclass('users_email_1') is null and to_regclass('users_email_2') is null as ok;
select 'users_city prefiks indeksi o''chirilgan' as test,
       to_regclass('users_city') is null as ok;
select 'primary key, users_email_uq va users_city_created saqlangan' as test,
       exists (select 1 from pg_index where indrelid = 'users'::regclass and indisprimary)
       and exists (select 1 from pg_index where indexrelid = to_regclass('users_email_uq') and indisunique)
       and to_regclass('users_city_created') is not null as ok;
select 'jadvalda aynan 3 ta indeks bor' as test,
       (select count(*) from pg_index where indrelid = 'users'::regclass) = 3 as ok;
select 'bir xil ta''rifli indekslar yo''q' as test,
       not exists (
         select 1 from pg_index where indrelid = 'users'::regclass
         group by indkey, indclass, indcollation, coalesce(indexprs::text, ''), coalesce(indpred::text, '')
         having count(*) > 1) as ok;
select 'jadvaldagi 5000 qator saqlangan' as test,
       (select count(*) from users) = 5000 as ok;
```

## Qachon qo'llamaslik kerak

- Kam yoziladigan jadvalda (asosan o'qiladigan, kichik) ortiqcha indekslarni qidirishga vaqt sarflamang: yozuv kuchayishi sezilarli emas.
- `idx_scan = 0` ga qarab bir zumda o'chirmang: oynani, replikalarni, oylik hisobotlarni va tashqi kalit ustunlarini tekshiring.
- Cheklov indekslarini (primary key, UNIQUE, exclusion constraint) "ishlatilmayapti" deb o'chirmang: ular ma'lumot yaxlitligini ta'minlaydi.
- Prefiks indeksni mexanik o'chirmang: undan foydalanadigan so'rov chastotasi yuqori va indeks juda kichik bo'lsa, qoldirish ma'qul.
- Indeks bloat'ini muntazam `REINDEX` bilan davolashga urinmang, sabab (uzoq tranzaksiya, autovacuum'ning kechikishi, ustunni tez-tez yangilash) hal qilinmasa bloat qaytadi (28-31 va 33-darslar).
- `fillfactor`'ni hamma jadvalga bir yo'la kamaytirmang: u HOT uchun joy qoldiradi, lekin jadvalni va keshni kattalashtiradi.

## Production'da

- Hajm bo'yicha tartiblangan indekslar ro'yxatini oylik ko'rib chiqing: katta indeks va `last_idx_scan` eskirgan yoki bo'sh bo'lsa, nomzod.
- O'chirishdan oldin: statistika boshlangan vaqt (`pg_stat_database.stats_reset`), barcha replikalar, `pg_get_indexdef` bilan ta'rifni saqlash, tashqi kalit ustunlari.
- O'chirish: `DROP INDEX CONCURRENTLY` (tranzaksiya ichida emas). Birinchi navbatda bir xil va prefiks indekslarni oling: ular xavfi eng kam.
- Tez-tez yangilanadigan ustun uchun B-tree indeks kerakligini qayta o'ylang: BRIN yoki indekssiz yo'l, yoki partial indeks (42-darsda) HOT'ni saqlab qolishi mumkin.
- Bloat monitoringi: `pgstattuple` kengaytmasining `pgstatindex` funksiyasi `avg_leaf_density` ni beradi. Indeks hajmini jadvalning tirik qatorlari soniga nisbatan kuzating (91-darsda monitoring).
- B-tree indeksining `fillfactor`'i odatda 90. Faqat qo'shishlar bo'ladigan indeksda uni oshirish, tasodifiy yangilanadigan indeksda kamaytirish mumkin, lekin buni o'lchab qiling.
- Qayta qurish: bloat'ni `REINDEX INDEX CONCURRENTLY` bilan qaytaring (47-darsda), keyin hajm va `idx_scan` ni solishtiring.

## Xulosa

- Har indeks har `INSERT`ga yozuv qo'shadi: laboratoriyada 4 indeksli jadvalga INSERT 181400 buffer, indekssiziga 20370 buffer sarfladi.
- HOT update indekslarga tegmaydi, lekin faqat indekslangan ustun o'zgarmasa va sahifada joy bo'lsa. BRIN (summarizing indeks) HOT'ni bloklamaydi.
- `idx_scan = 0` o'chirish uchun nomzod, isbot emas: oyna, replikalar, tashqi kalitlar, cheklovlar va noto'g'ri yopilishdan keyingi nollanish hisobga olinsin.
- Takrorlanuvchi (bir xil ta'rif) va prefiks indekslar eng xavfsiz o'chiriladi; UNIQUE nusxani qoldiring.
- UPDATE oqimi indeksni bo'rttiradi, `VACUUM` uni qisqartirmaydi; `REINDEX` (yoki `CONCURRENTLY`) hajmni qaytaradi.
