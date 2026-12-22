---
n: 11
slug: toast
title: "TOAST: katta qiymatlar, siqish va tashqi saqlash"
summary: "Tuple sahifalar orasida bo'linmaydi, shuning uchun 2 KB dan oshgan qatorlarda TOAST ishga tushadi: katta ustun qiymatlari siqiladi (PostgreSQL 19 da default lz4) va/yoki jadvalga biriktirilgan alohida pg_toast jadvaliga 2000 baytga yaqin chunk'lar bo'lib ko'chiriladi, asosiy tuple'da esa 18 baytlik pointer qoladi. To'rt strategiya (PLAIN, EXTENDED, EXTERNAL, MAIN), toast_tuple_target, 1 GB chegara, UPDATE'da o'zgarmagan qiymat qayta yozilmasligi, o'qishda detoast narxi EXPLAIN (ANALYZE, BUFFERS) bilan, indeks yozuvlari uchun cheklov va SET STORAGE ning faqat yangi qiymatlarga ta'siri."
duration: 60
sources:
  - id: pg-toast
    note: "Storage bo'limi 'TOAST': tuple sahifalarni kesib o'tmasligi sababi, varlena header bitlari va 1 GB chegara, on-disk TOAST jadvali (chunk_id, chunk_seq, chunk_data, TOAST_MAX_CHUNK_SIZE), 18 baytlik pointer, TOAST_TUPLE_THRESHOLD va TOAST_TUPLE_TARGET, to'rt strategiya, UPDATE'da o'zgarmagan qiymatlar saqlanishi"
  - id: rogov
    note: "PostgreSQL 14 Internals: TOAST'ning umumiy g'oyasi uchun fon (kitob 14 versiyasi bo'yicha); default siqish usuli kabi PostgreSQL 19 dagi o'zgarishlar hujjat va release notes bo'yicha qayta tekshirilgan"
  - id: suzuki
    note: "The Internals of PostgreSQL: TOAST va jadval hajmini o'lchash uchun umumiy fon; barcha raqamlar PostgreSQL 19 laboratoriyasidan olingan"
quiz:
  - q: "docs jadvalida 200 qator, har birining body ustuni katta va tashqarida (out-of-line) saqlangan. EXPLAIN (ANALYZE, BUFFERS) da SELECT count(id) FROM docs Aggregate tugunida 2 buffer ko'rsatdi, SELECT sum(length(body)) FROM docs esa 937. Seq Scan tuguni ikkala holatda ham 2. Farq qayerdan?"
    options:
      - "Ikkinchi so'rov primary key indeksini ham boshidan oxirigacha o'qiydi: 935 buffer o'shaniki"
      - "length(body) TOAST chunk'larini o'qiydi va bu o'qishlar Aggregate tugunida hisobga olinadi"
      - "sum() har qator qiymatini qo'shayotganda asosiy jadval sahifasini diskdan qaytadan o'qiydi"
      - "937 buffer asosiy jadval hajmi, count so'rovi esa shu sahifalarni visibility map'dan sanagan"
    answer: 1
    explain: "Asosiy jadvalda faqat 18 baytlik pointer turadi, qiymatning o'zi TOAST jadvalida. count(id) pointer'ni ochmaydi. length(body) esa qiymatni to'liq tiklashi kerak: u yo'lda TOAST jadvali va uning indeksidan chunk'larni o'qiydi. Bu o'qish ifoda (Aggregate) bajarilayotganda sodir bo'ladi, shuning uchun u Seq Scan'ga emas, shu tugunga yoziladi. Ikkala so'rov bir xil sahifalardan keshdan o'qiydi (hit)."
  - q: "10 MB li body ustuni tashqarida saqlanayotgan qatorda faqat title ustunini UPDATE qildik. TOAST jadvaliga nima bo'ladi?"
    options:
      - "10 MB qiymat TOAST jadvalida qayta yoziladi, chunki qatorning yangi versiyasi yaratiladi"
      - "Eski chunk'lar darhol o'chirilib, o'rniga yangi chunk_id bilan aynan shu qiymat yoziladi"
      - "body tashqaridan qaytarilib, yangi tuple ichiga to'liq ko'chiriladi va chunk'lar bo'shatiladi"
      - "TOAST jadvaliga umuman tegilmaydi: yangi tuple o'sha eski pointer'ning o'zini ko'chirib oladi"
    answer: 3
    explain: "Hujjatga ko'ra UPDATE'da o'zgarmagan out-of-line qiymatlar o'z holicha saqlanadi, shuning uchun body'ga tegmaydigan UPDATE TOAST narxini keltirmaydi. Laboratoriyada title o'zgargan qatorlarda pg_column_toast_chunk_id o'zgarmadi. body o'zgarsa, butun yangi qiymat yangi chunk_id bilan yoziladi (qiymat qisman o'zgartirilmaydi), eski chunk'lar esa VACUUM bilan tozalanadi."
  - q: "Ustun uchun ALTER TABLE docs ALTER COLUMN body SET STORAGE EXTERNAL bajarildi. Jadvalda allaqachon siqilgan qiymatlar bor. Ularga nima bo'ladi?"
    options:
      - "Hech narsa o'zgarmaydi: yangi strategiya bundan keyin yoziladigan qiymatlarga qo'llanadi"
      - "ALTER jadvalni qayta yozib, ularning hammasini darhol siqilmagan holatga o'tkazadi"
      - "Ular keyingi oddiy VACUUM paytida ochilib, siqilmagan holda qayta saqlanadi"
      - "ALTER xato beradi: jadvalda siqilgan qiymat bor ustunning STORAGE'i o'zgarmaydi"
    answer: 0
    explain: "SET STORAGE faqat ustun strategiyasini katalogda o'zgartiradi, mavjud tuple'larga tegmaydi. Laboratoriyada ALTER dan keyin 88 ta qiymat hanuz siqilgan edi; UPDATE ... SET payload = payload || '' ularni yangi qiymat sifatida qayta yozdi va siqilganlar soni 0 ga tushdi. Oddiy SET payload = payload yetmaydi: o'zgarmagan qiymat saqlanib qoladi."
  - q: "text ustuni ustiga oddiy B-tree indeks yaratilganda xato chiqdi: index row size 6408 exceeds btree version 4 maximum 2704. TOAST nega buni hal qilmadi?"
    options:
      - "Indeks yozuvlari TOAST mexanizmidan foydalanmaydi: qiymatni siqib ham ko'rmaydi"
      - "Xato soxta: 6408 bayt 8 KB sahifaga sig'adi, indeksni REINDEX qilsa yaratiladi"
      - "Indeksda qiymat siqiladi, lekin tashqariga chiqmaydi va chegaradan oshib qoladi"
      - "TOAST indeksdagi qiymatni tashqariga chiqaradi, lekin buning uchun PRIMARY KEY kerak"
    answer: 2
    explain: "Indeks yozuvi uchun TOAST faqat siqishni sinaydi (TOAST_INDEX_TARGET), qiymatni tashqariga chiqarmaydi. Tuple siqilgandan keyin ham B-tree sahifasida uchta yozuv sig'ishi uchun belgilangan chegaradan (8 KB sahifada 2704 bayt) oshsa, xato chiqadi. Yechim: indekslamaslik, qiymatning xesh yoki prefiksini indekslash (expression index), to'liq matn qidiruvi uchun boshqa indeks turi (44-darsda)."
  - q: "Katta, deyarli siqilmaydigan text ustunida ko'p so'rov substr(body, 1, 200) bilan faqat boshini o'qiydi. Qaysi strategiya shu ish yuki uchun mantiqiy?"
    options:
      - "PLAIN: qiymat asosiy tuple ichida tursin, substr qo'shimcha jadvalga bormaydi"
      - "EXTERNAL: siqishsiz tashqarida turadi va substr kerakli chunk'larnigina o'qiydi"
      - "MAIN: qiymat siqilib asosiy tuple'da qoladi, substr uni ochmasdan boshini oladi"
      - "EXTENDED: default strategiya, siqilgan qiymat istalgan substr uchun eng arzon"
    answer: 1
    explain: "Hujjat aynan shuni aytadi: EXTERNAL siqishni o'chiradi, shuning uchun text va bytea ustunlarida substring operatsiyalari faqat kerakli bo'lakni olib keladi. Laboratoriyada 50 ta 64 000 belgili qiymat uchun EXTERNAL da 159, siqilgan EXTENDED da 509 buffer sarflandi. PLAIN katta qiymatlarni saqlay olmaydi (qator sig'maydi), MAIN esa tashqariga chiqarishdan qochadi."
  - q: "text ustunida 1500 baytlik, yaxshi siqiladigan qiymat bor, jadvalning boshqa ustunlari kichik: qator hajmi 1550 bayt atrofida. TOAST ishga tushadimi?"
    options:
      - "Yo'q: qator hajmi 2 KB atrofidagi TOAST chegarasidan kichik"
      - "Ha: 1 KB dan oshgan har qanday text qiymati avtomatik siqiladi"
      - "Ha: 1500 baytli qiymatning hammasi TOAST jadvaliga chiqariladi"
      - "Ha, lekin `default_toast_compression = lz4` qilingan bo'lsagina"
    answer: 0
    explain: "TOAST ustun qiymatiga emas, butun qator hajmiga qaraydi: qator toast_tuple_target (default'da 8 KB sahifada 2032 bayt) dan oshsagina siqish yoki tashqariga ko'chirish sinaladi. 1550 baytli qator o'z holicha asosiy sahifada turadi. Siqish usuli (pglz yoki lz4) bunga aloqador emas."
  - q: "Asosiy jadvalning tuple'ida tashqarida saqlangan 5 MB li qiymat o'rnida nima turadi?"
    options:
      - "Qiymatning birinchi 2 KB qismi, qolgani esa TOAST jadvalidagi chunk'larda turadi"
      - "Qiymatning xeshi: TOAST jadvalidagi chunk'lar aynan shu xesh bo'yicha qidiriladi"
      - "18 baytlik pointer: qiymat TOAST'ning qayerida ekanini bildiradi"
      - "Hech narsa: ustun null bitmap'da NULL deb belgilanib, qiymat TOAST'dan olinadi"
    answer: 2
    explain: "Pointer qiymat hajmiga bog'liq emas va 18 bayt: laboratoriyada tashqi ustunli qatorning ma'lumot qismi 31 bayt chiqdi (id 4, title 9 va pointer 18). Tuple'da HEAP_HASEXTERNAL bayrog'i o'rnatiladi. Qiymatning boshi asosiy tuple'da qolmaydi: qiymat butunligicha chunk'larga bo'linadi. NULL esa qiymat yo'q degani, bitmap bilan belgilanadi."
task:
  title: "Siqilmaydigan tashqi saqlash"
  prompt: |
    Starter `messages` jadvalini (100 qator, `payload` ustuni 6400 belgili matn) yaratadi. `payload` default strategiya (`EXTENDED`) bilan saqlangan: ko'p qiymatlar `lz4` bilan siqilgan. Vazifa: `payload` ustunini siqilmaydigan, lekin tashqarida saqlanadigan qiling va mavjud qatorlarni ham shu strategiya bilan qayta yozing.

    Talablar:

    - `payload` ustunining saqlash strategiyasi `EXTERNAL` bo'lsin (`pg_attribute.attstorage = 'e'`);
    - jadvalda siqilgan `payload` qiymati qolmasin (`pg_column_compression(payload)` hamma qatorda `NULL`);
    - hamma `payload` tashqarida (out-of-line) turishda davom etsin;
    - qatorlar soni va `payload` uzunligi (6400) o'zgarmasin.
  lang: sql
  starter: |
    create table messages (id int primary key, subject text, payload text);
    insert into messages
    select g, 'subject ' || g, (select string_agg(md5(g::text || i::text), '') from generate_series(1, 200) i)
    from generate_series(1, 100) g;

    select count(*) filter (where pg_column_compression(payload) is not null) as compressed,
           count(*) filter (where pg_column_toast_chunk_id(payload) is not null) as external
    from messages;
  solution: |
    create table messages (id int primary key, subject text, payload text);
    insert into messages
    select g, 'subject ' || g, (select string_agg(md5(g::text || i::text), '') from generate_series(1, 200) i)
    from generate_series(1, 100) g;

    alter table messages alter column payload set storage external;
    update messages set payload = payload || '';

    select count(*) filter (where pg_column_compression(payload) is not null) as compressed,
           count(*) filter (where pg_column_toast_chunk_id(payload) is not null) as external
    from messages;
  solutionNotes: |
    - `ALTER TABLE ... SET STORAGE EXTERNAL` faqat katalogdagi strategiyani (`attstorage`) o'zgartiradi. Jadvalda turgan siqilgan qiymatlarga tegmaydi: faqat keyin yoziladigan qiymatlarga qo'llanadi.
    - Eski qiymatlarni qayta yozish uchun ularni yangi qiymat qilish kerak. `update ... set payload = payload` yetmaydi: hujjatga ko'ra UPDATE'da o'zgarmagan tashqi qiymat o'z holicha saqlanadi. `payload || ''` yangi, detoast qilingan qiymat hosil qiladi va u yangi strategiya bilan yoziladi (siqilmaydi, chunk'larga bo'linadi).
    - Natijada hamma qiymat hanuz tashqarida (qator 2 KB dan katta), lekin siqilmagan: bu `substr` kabi qisman o'qishlarni tezlashtiradi, jadval hajmi esa kattaroq bo'ladi.
    - Keng jadvalda `update` hamma qatorni qayta yozadi va `VACUUM` kerak qiladigan o'lik tuple'lar hosil qiladi; katta jadvalda bu bosqichma-bosqich, qismlab bajariladi.
  checklist:
    - "payload ustuni EXTERNAL strategiyaga o'tkazilgan (attstorage = 'e')"
    - "Mavjud qatorlar qayta yozilgan: siqilgan qiymat qolmagan"
    - "payload har qatorda tashqarida (out-of-line) turibdi"
    - "update ... set payload = payload emas, yangi qiymat hosil qiluvchi ifoda ishlatilgan"
---

## Muammo

`documents` jadvalida HTML sahifalar va JSON hisobotlar saqlanadi. `SELECT count(*)` bir zumda ishlaydi, ammo `SELECT * FROM documents WHERE id = 5` bitta qator uchun ham sezilarli vaqt oladi va bu so'rovlar ro'yxatni yuklaganda butun ilova sekinlashadi. Bundan tashqari `pg_relation_size('documents')` bir necha megabayt ko'rsatadi, `pg_total_relation_size` esa gigabaytlar: "jadval kichik, hajm qayerga ketdi?". Uchinchi hodisa: katta matn ustuniga indeks yaratganda `index row size ... exceeds btree version 4 maximum` xatosi chiqadi.

Hamma narsaning sababi bitta: PostgreSQL tuple'ni sahifalar orasida bo'lmaydi, 8 KB li sahifaga esa megabaytlik qiymat sig'maydi. Buni hal qiladigan mexanizm TOAST (The Oversized-Attribute Storage Technique). U shaffof ishlaydi, shuning uchun uni bilmagan dasturchi narxini ham ko'rmaydi.

## Asosiy g'oya

Tuple sahifaga butunligicha sig'ishi shart, sahifa esa 8 KB (8-dars). Katta qiymatni saqlash uchun PostgreSQL ikki narsa qiladi: qiymatni siqadi va/yoki uni asosiy jadvaldan tashqariga, alohida jadvalga bo'laklab ko'chiradi. Hujjat buni "katta ustun qiymatlari siqiladi va/yoki bir necha jismoniy qatorga bo'linadi" deb tavsiflaydi.

TOAST faqat o'zgaruvchan uzunlikli (varlena) turlarda ishlaydi: `text`, `varchar`, `bytea`, `jsonb`, `numeric`, massivlar. Bu turlarning qiymati boshida uzunlik maydoni bor (10-darsda varlena header), TOAST shu maydonning ikki bitidan foydalanib qiymatning holatini belgilaydi: oddiy, qisqa, siqilgan yoki tashqi pointer. Shu sababli bitta qiymatning mantiqiy hajmi 1 GB (2^30 - 1 bayt) bilan cheklangan. `integer`, `uuid`, `boolean` kabi fixed-width turlar TOAST'ga tushmaydi.

### Qachon ishga tushadi

TOAST qiymatga emas, qatorga qaraydi. Yangi tuple yozilayotganda uning hajmi `TOAST_TUPLE_THRESHOLD` dan oshsa (8 KB sahifada qator 4 tadan sig'adigan eng katta hajm, ya'ni default'da 2032 bayt (manba kodida `MaximumBytesPerTuple(4)`; hujjat 2040 deb yozadi, lekin 1996 baytlik chunk hajmi 2032 dan chiqadi), hujjatda "normally 2 kB"), TOAST kodi qatorni qisqartirishga kirishadi. U ustunlarni kattaligi bo'yicha ko'rib chiqadi, siqadi va/yoki tashqariga ko'chiradi, qator `TOAST_TUPLE_TARGET` (default'da yana 2032) dan kichik bo'lguncha yoki foyda qolmaguncha. Natijada qator 2 KB dan oshmasa TOAST'ga umuman tegilmaydi: 1500 baytlik matn o'z holicha sahifada turadi. Chegara har jadval uchun `ALTER TABLE ... SET (toast_tuple_target = N)` bilan o'zgartiriladi (N 128 bayt dan sahifa hajmi minus header gacha, faqat yangi tuple'larga ta'sir qiladi).

### Siqish va tashqi saqlash

Birinchisi siqish. Usulni `default_toast_compression` belgilaydi: `pglz` yoki `lz4` (u faqat server `--with-lz4` bilan yig'ilgan bo'lsa). PostgreSQL 19 da default `lz4` (release notes: default `pglz` dan `lz4` ga o'zgartirilgan; `postgresql.conf.sample` dagi izoh eski qiymatni ko'rsatib turishi mumkin, laboratoriyada `show default_toast_compression` `lz4` qaytaradi). Usul ustun uchun `COMPRESSION` opsiyasi bilan almashtiriladi va qiymat yozilgan paytdagi usul bilan qoladi: jadvalda ikki usul aralash bo'lishi mumkin.

Ikkinchisi tashqi saqlash. Qiymat jadvalga biriktirilgan TOAST jadvaliga (`pg_class.reltoastrelid`) ko'chiriladi. U oddiy jadval, faqat `pg_toast` sxemasida: `pg_toast.pg_toast_<jadval OID>`. Har toast-able ustunli jadvalning o'z TOAST jadvali bor. Unda uchta ustun:

- `chunk_id` (OID): qaysi qiymatga tegishli;
- `chunk_seq`: qiymat ichida chunk tartib raqami;
- `chunk_data`: chunk baytlari.

Qiymat (siqilgan bo'lsa siqilganicha) `TOAST_MAX_CHUNK_SIZE` (8 KB sahifada 1996 bayt) li bo'laklarga bo'linadi, bir sahifaga to'rt chunk sig'adi. `(chunk_id, chunk_seq)` bo'yicha unikal indeks qiymatni tez topadi. Asosiy tuple'da esa 18 baytlik pointer qoladi: TOAST jadvalining OID'i, `chunk_id`, mantiqiy (asl) hajm, jismoniy (siqilgan) hajm va siqish usuli. Pointer hajmi qiymat hajmiga bog'liq emas.

```mermaid
flowchart LR
    subgraph heap["asosiy jadval (docs)"]
      T["tuple: id, title, TOAST pointer 18 bayt"]
    end
    subgraph toast["pg_toast.pg_toast_NNN"]
      C0["chunk_id 7001, seq 0, 1996 bayt"]
      C1["chunk_id 7001, seq 1, 1996 bayt"]
      C2["chunk_id 7001, seq 2, 1996 bayt"]
      C3["chunk_id 7001, seq 3, qoldiq"]
    end
    T -->|"chunk_id 7001"| C0
    C0 --> C1 --> C2 --> C3
```

### To'rt strategiya

Har ustun uchun saqlash strategiyasi bor. Turning default'i `pg_type.typstorage`, ustundagisi `pg_attribute.attstorage`:

| Strategiya | Kod | Siqish | Tashqariga | Qachon |
|---|---|---|---|---|
| `PLAIN` | `p` | yo'q | yo'q | non-varlena turlar (faqat shu) |
| `EXTENDED` | `x` | ha | ha | `text`, `jsonb`, `bytea` default'i: avval siqadi, yetmasa tashqariga |
| `EXTERNAL` | `e` | yo'q | ha | siqilmaydigan yoki qisman o'qiladigan katta qiymat |
| `MAIN` | `m` | ha | oxirgi chora | qiymat asosiy tuple'da turishi afzal |

Strategiya `ALTER TABLE ... ALTER COLUMN ... SET STORAGE ...` bilan o'zgartiriladi. Uning ta'siri faqat keyin yoziladigan qiymatlarda: mavjud tuple'lar o'z holicha qoladi.

## Chuqurroq: UPDATE, o'qish va indeks

### UPDATE'da nima bo'ladi

Hujjatga ko'ra UPDATE'da o'zgarmagan out-of-line qiymatlar o'z holicha saqlanadi: yangi tuple eski pointer'ni ko'chirib oladi, TOAST jadvaliga tegilmaydi. Shuning uchun katta `body` ustunli qatorda faqat `title` yoki `status` ni yangilash arzon. Aksincha `body` o'zgarsa, qiymatning bir baytiga ham tegilgan bo'lsa ham, butun yangi qiymat yangi `chunk_id` bilan qayta yoziladi va eski chunk'lar o'lik bo'lib qoladi: ularni TOAST jadvalining o'z `VACUUM`'i (autovacuum uni ham ko'radi) tozalaydi. Demak katta `jsonb` ning bitta kalitini tez-tez yangilash har safar butun hujjatni qayta yozadi. Bunday ish yukida yangilanadigan maydonlarni alohida ustun yoki jadvalga ajratish ma'qul.

### O'qishda narx

TOAST qiymati faqat kerak bo'lganda (detoast) tiklanadi. Pointer asosiy tuple bilan birga o'qiladi, qiymatning o'zi esa ifoda uni ishlatgan paytda, chunki ko'p so'rovlar uni umuman ochmaydi. Shu bois `SELECT id, status` katta ustunlarga tegmaydi, `SELECT *` esa har qatorning har katta qiymati uchun TOAST jadvali va uning indeksini o'qiydi. `EXPLAIN (ANALYZE, BUFFERS)` da bu o'qishlar skan tuguniga emas, qiymatni ishlatgan tugunga (Aggregate, Sort, natijani yuboruvchi tugun) yoziladi. Siqilgan qiymat to'liq o'qiladi va ochiladi. Siqilmagan (`EXTERNAL`) qiymatdan `substr` kabi operatsiyalar faqat kerakli chunk'larni oladi.

### Indeks yozuvlari

Indeks yozuvi uchun TOAST cheklangan: u faqat siqishni sinaydi (`TOAST_INDEX_TARGET` = `MaxHeapTupleSize / 16` = 510 bayt), tashqariga chiqarmaydi. Yozuv siqilgandan keyin ham B-tree sahifasining uchdan biri chegarasidan oshsa (8 KB sahifada 2704 bayt), `CREATE INDEX` yoki `INSERT` xato beradi. Shu sababli uzun matn ustuniga to'g'ridan-to'g'ri B-tree qo'yilmaydi (49-darsda matn indekslari).

### O'lchash vositalari

`pg_column_size(ustun)` qiymatning saqlangan (ya'ni siqilgan yoki pointer ko'rsatgan jismoniy) hajmini beradi, `length` esa mantiqiy uzunlikni. `pg_column_compression(ustun)` qiymat qaysi usul bilan siqilganini yoki `NULL` (siqilmagan) ekanini, `pg_column_toast_chunk_id(ustun)` tashqi qiymatning `chunk_id` sini (qiymat inline bo'lsa `NULL`) ko'rsatadi. Jadvalning umumiy hajmi: `pg_table_size` (asosiy + TOAST + fork'lar), `pg_total_relation_size` (shu bilan birga indekslar).

## Misol: TOAST'ni ushlab ko'ramiz

Birinchi tajriba: ikki xil qiymat. Yaxshi siqiladigan 11 000 belgili takrorlanuvchi matn va deyarli siqilmaydigan hex satr (md5 ketma-ketligi). TOAST jadvaliga to'g'ridan-to'g'ri murojaat qilish uchun yordamchi funksiya yozamiz.

```pg run
create table docs (id int primary key, title text, body text);
insert into docs
select g, 'hujjat ' || g, repeat('buyurtma tafsilotlari ', 500) from generate_series(1, 3) g;
insert into docs
select g, 'hujjat ' || g, (select string_agg(md5(g::text || i::text), '') from generate_series(1, 200) i)
from generate_series(4, 6) g;

show default_toast_compression;

select id, length(body) as chars, pg_column_size(body) as stored,
       pg_column_compression(body) as comp,
       pg_column_toast_chunk_id(body) is not null as external
from docs order by id;

create function toast_stats(rel regclass)
returns table(chunks bigint, max_chunk int, total_bytes bigint)
language plpgsql as $$
begin
  return query execute format(
    'select count(*), max(length(chunk_data)), sum(length(chunk_data)) from %s',
    (select reltoastrelid::regclass from pg_class where oid = rel));
end $$;

select * from toast_stats('docs');
```

```text
 default_toast_compression
---------------------------
 lz4
(1 row)

 id | chars | stored | comp | external
----+-------+--------+------+----------
 1  | 11000 | 83     | lz4  | f
 2  | 11000 | 83     | lz4  | f
 3  | 11000 | 83     | lz4  | f
 4  | 6400  | 6364   | lz4  | t
 5  | 6400  | 6369   | lz4  | t
 6  | 6400  | 6375   | lz4  | t
(6 rows)

 chunks | max_chunk | total_bytes
--------+-----------+-------------
 12     | 1996      | 19108
(1 row)
```

Default usul `lz4`. Birinchi uchta qator: 11 000 belgi `lz4` bilan 83 baytgacha siqildi va tashqariga chiqmadi (`external` = `f`): siqilgan qiymat qatorni 2 KB dan pastga tushirdi. Keyingi uchta qiymat 6400 belgi hex satr: siqish deyarli foyda bermadi (6364 bayt), qator 2 KB dan baribir katta, shuning uchun siqilgan holda tashqariga ko'chirildi (`external` = `t`). Demak `EXTENDED` strategiya ketma-ket ishlaydi: avval siqish, keyin ham sig'masa tashqariga. TOAST jadvalida jami 12 chunk: har qiymat 6364-6375 bayt, ya'ni 4 chunk (`ceil(6364 / 1996)`), eng katta chunk 1996 bayt (default `TOAST_MAX_CHUNK_SIZE`), yig'indi 19 108 bayt = uchala siqilgan qiymatning hajmi.

Asosiy tuple'ning ichiga qaraymiz: pointer rostdan 18 baytmi?

```pg run
create extension pageinspect;
create table docs (id int primary key, title text, body text);
insert into docs
select g, 'hujjat ' || g, (select string_agg(md5(g::text || i::text), '') from generate_series(1, 200) i)
from generate_series(1, 3) g;

select lp, lp_len, t_hoff, length(t_data) as data_len,
       array_to_string(array(
         select replace(f, 'HEAP_', '')
         from unnest((heap_tuple_infomask_flags(t_infomask, t_infomask2)).raw_flags) f), ' ') as flags
from heap_page_items(get_raw_page('docs', 0));

select pg_relation_size('docs') / 8192 as heap_pages,
       pg_relation_size((select reltoastrelid from pg_class where relname = 'docs')) / 8192 as toast_pages;
```

```text
 lp | lp_len | t_hoff | data_len | flags
----+--------+--------+----------+--------------------------------------
 1  | 55     | 24     | 31       | HASVARWIDTH HASEXTERNAL XMAX_INVALID
 2  | 55     | 24     | 31       | HASVARWIDTH HASEXTERNAL XMAX_INVALID
 3  | 55     | 24     | 31       | HASVARWIDTH HASEXTERNAL XMAX_INVALID
(3 rows)

 heap_pages | toast_pages
------------+-------------
 1          | 3
(1 row)
```

Har tuple 55 bayt (`lp_len`), ma'lumot qismi 31 bayt: `id` 4, `title` (`'hujjat 1'`, 1 baytli header bilan 9 bayt) va `body` o'rnidagi 18 bayt pointer. `HASEXTERNAL` bayrog'i (9-darsdagi `t_infomask`) tuple'da tashqi ustun borligini aytadi. Uchta qator asosiy jadvalda bitta sahifa, TOAST jadvalida esa 3 sahifa: qiymatlarning asosiy hajmi shu yerda. `pg_relation_size('docs')` shu sababli kichik ko'rinadi: TOAST uni o'z ichiga olmaydi, `pg_total_relation_size` esa oladi.

Endi o'qish narxi. 200 qator, har birida katta tashqi `body`.

```pg run
create table docs (id int primary key, title text, body text);
insert into docs
select g, 'hujjat ' || g, (select string_agg(md5(g::text || i::text), '') from generate_series(1, 400) i)
from generate_series(1, 200) g;
vacuum analyze docs;

select pg_relation_size('docs') / 8192 as heap_pages,
       pg_relation_size((select reltoastrelid from pg_class where relname = 'docs')) / 8192 as toast_pages;

explain (analyze, buffers, costs off, timing off, summary off) select count(id) from docs;
explain (analyze, buffers, costs off, timing off, summary off) select sum(length(body)) from docs;
explain (analyze, buffers, costs off, timing off, summary off) select sum(pg_column_size(body)) from docs;
```

```text
 heap_pages | toast_pages
------------+-------------
 2          | 334
(1 row)

Aggregate (actual rows=1.00 loops=1)
  Buffers: shared hit=2
  ->  Seq Scan on docs (actual rows=200.00 loops=1)
        Buffers: shared hit=2
Planning:
  Buffers: shared hit=19 read=1

Aggregate (actual rows=1.00 loops=1)
  Buffers: shared hit=937
  ->  Seq Scan on docs (actual rows=200.00 loops=1)
        Buffers: shared hit=2
Planning:
  Buffers: shared hit=5 read=1

Aggregate (actual rows=1.00 loops=1)
  Buffers: shared hit=2
  ->  Seq Scan on docs (actual rows=200.00 loops=1)
        Buffers: shared hit=2
```

Asosiy jadval 2 sahifa, TOAST jadvali 334 sahifa. `count(id)` 2 buffer: faqat asosiy sahifalar. `sum(length(body))` da Seq Scan tuguni o'sha 2 buffer, lekin Aggregate tuguni 937 buffer ko'rsatadi: `length(body)` har qiymatni detoast qiladi va TOAST jadvali bilan uning indeksini o'qiydi. `pg_column_size(body)` esa pointer'dagi hajmni o'qiydi, qiymatni ochmaydi: yana 2 buffer. Bu `SELECT *` va ORM'larning "hamma ustun" so'rovlari nega qimmat ekanini ko'rsatadi: bitta so'rovga 937 buffer, asosiy jadvalning 2 sahifasidan yuzlab marta ko'p.

UPDATE'ning TOAST'ga ta'siri. `pg_column_toast_chunk_id` qiymat identifikatorini beradi: o'zgarmasa, qiymat qayta yozilmagan.

```pg run
create table docs (id int primary key, title text, body text);
insert into docs
select g, 'hujjat ' || g, (select string_agg(md5(g::text || i::text), '') from generate_series(1, 400) i)
from generate_series(1, 3) g;

create temp table before as select id, pg_column_toast_chunk_id(body) as chunk from docs;

update docs set title = 'yangi ' || id where id <= 2;
update docs set body = body || 'x' where id = 3;

select b.id, b.chunk = pg_column_toast_chunk_id(d.body) as same_chunk
from before b join docs d using (id)
order by id;
```

```text
 id | same_chunk
----+------------
 1  | t
 2  | t
 3  | f
(3 rows)
```

1- va 2-qatorlarda `title` o'zgardi: `chunk_id` o'sha-o'sha (`same_chunk` = `t`), TOAST jadvaliga tegilmadi. 3-qatorda `body` ga bitta belgi qo'shildi va qiymat butunlay yangi `chunk_id` bilan qayta yozildi (`f`).

Strategiya va qisman o'qish. `a` jadvalida `body` ustuni `EXTERNAL`, `b` da default `EXTENDED`; bir xil 64 000 belgili ma'lumot.

```pg run
create table a (id int primary key, body text);
alter table a alter column body set storage external;
create table b (id int primary key, body text);
insert into a
select g, (select string_agg(md5(g::text || i::text), '') from generate_series(1, 2000) i)
from generate_series(1, 50) g;
insert into b select id, body from a;
vacuum analyze a;
vacuum analyze b;

select (select pg_column_size(body) from a where id = 1) as a_stored,
       (select pg_column_compression(body) from a where id = 1) as a_comp,
       (select pg_column_size(body) from b where id = 1) as b_stored,
       (select pg_column_compression(body) from b where id = 1) as b_comp;

select attrelid::regclass as tbl, attname, attstorage
from pg_attribute where attrelid in ('a'::regclass, 'b'::regclass) and attname = 'body' order by 1;

explain (analyze, buffers, costs off, timing off, summary off) select sum(length(substr(body, 1, 100))) from a;
explain (analyze, buffers, costs off, timing off, summary off) select sum(length(substr(body, 1, 100))) from b;
```

```text
 a_stored | a_comp | b_stored | b_comp
----------+--------+----------+--------
 64000    | NULL   | 59574    | lz4
(1 row)

 tbl | attname | attstorage
-----+---------+------------
 a   | body    | e
 b   | body    | x
(2 rows)

Aggregate (actual rows=1.00 loops=1)
  Buffers: shared hit=159
  ->  Seq Scan on a (actual rows=50.00 loops=1)
        Buffers: shared hit=1
Planning:
  Buffers: shared hit=2 read=1

Aggregate (actual rows=1.00 loops=1)
  Buffers: shared hit=509
  ->  Seq Scan on b (actual rows=50.00 loops=1)
        Buffers: shared hit=1
```

`a` (`EXTERNAL`) qiymati 64 000 bayt, siqilmagan (`a_comp` = `NULL`). `b` da `lz4` uni 59 574 baytga siqdi. 50 qatordan faqat birinchi 100 belgini o'qiganda `a` 159 buffer, `b` 509 buffer sarfladi: `lz4` bilan siqilgan qiymatdan prefiks olish uchun ham butun siqilgan qiymat o'qiladi (`pglz` da manba kodi faqat yetarli bo'lakni oladi), siqilmaganidan esa faqat birinchi chunk'lar olinadi. Narxi: siqilmagan qiymat siqilganidan 7 foizdan ko'proq joy oladi (64 000 va 59 574 bayt); yaxshi siqiladigan matnda farq ancha katta bo'ladi.

Indeks yozuvining cheklovi.

```pg run
create table docs (id int primary key, body text);
insert into docs
select g, (select string_agg(md5(g::text || i::text), '') from generate_series(1, 200) i)
from generate_series(1, 3) g;

create index docs_body_idx on docs (body);
create index docs_body_md5_idx on docs (md5(body));
select indexrelid::regclass as idx from pg_index where indrelid = 'docs'::regclass order by 1;
```

```text
ERROR: index row size 6408 exceeds btree version 4 maximum 2704 for index "docs_body_idx"
DETAIL: Index row references tuple (0,2) in relation "docs".
HINT: Values larger than 1/3 of a buffer page cannot be indexed.
Consider a function index of an MD5 hash of the value, or use full text indexing.

 idx
-------------------
 docs_pkey
 docs_body_md5_idx
(2 rows)
```

6400 belgili hex satr siqilgandan keyin ham 2704 baytdan katta: `CREATE INDEX` xato bilan tugaydi, xabarda indeks yozuvining haqiqiy hajmi va `maximum 2704` ko'rinadi. Xabar kamdan-kam: odatda xatoni production'da, yetarli uzun matn kelganda ko'rasiz. Yechim: qiymatning xeshini (`md5(body)` 32 belgili matn qaytaradi) indekslash: ifodali indeks muammosiz yaratiladi, lekin faqat tenglik qidiruvi uchun, `LIKE` yoki saralash uchun emas.

### Mashq: siqilmaydigan tashqi saqlash

Starter 100 qatorli `messages` jadvalini yaratadi: `payload` har qatorda 6400 belgi, default strategiya, ko'plari `lz4` bilan siqilgan va hammasi tashqarida. Vazifa: `payload` ni `EXTERNAL` ga o'tkazing va mavjud qatorlarni ham qayta yozing, shunda siqilgan qiymat qolmasin.

```pg run
create table messages (id int primary key, subject text, payload text);
insert into messages
select g, 'subject ' || g, (select string_agg(md5(g::text || i::text), '') from generate_series(1, 200) i)
from generate_series(1, 100) g;

select count(*) filter (where pg_column_compression(payload) is not null) as compressed,
       count(*) filter (where pg_column_toast_chunk_id(payload) is not null) as external
from messages;
```

```pg test
select 'payload strategiyasi EXTERNAL' as test,
       (select attstorage from pg_attribute where attrelid = 'messages'::regclass and attname = 'payload') = 'e' as ok;
select 'siqilgan qiymat qolmagan' as test,
       (select count(*) from messages where pg_column_compression(payload) is not null) = 0 as ok;
select 'hamma payload tashqarida' as test,
       (select count(*) from messages where pg_column_toast_chunk_id(payload) is not null) = 100 as ok;
select 'qatorlar soni va payload uzunligi o''zgarmagan' as test,
       (select count(*) from messages where length(payload) = 6400) = 100 as ok;
```

## Qachon qo'llamaslik kerak

TOAST ko'p ishni o'zi qiladi, lekin uning narxini va chegaralarini bilish kerak.

- `SELECT *` ni katta ustunli jadvalda ishlatmang. Har tashqi qiymat uchun qo'shimcha o'qish va tarmoq trafigi: ilovaga keraksiz 6 MB `body` yuboriladi. ORM'da kerakli ustunlarni aniq ko'rsating (94-darsda), yoki katta ustunlarni alohida jadvalga ajrating.
- Fayllarni (yuzlab MB) bazada saqlashga shoshilmang. Bitta qiymat 1 GB bilan cheklangan, qiymat xotirada to'liq tiklanadi va mijozga bir butun yuboriladi, backup va replikatsiya trafigi ham shuncha oshadi. Katta fayllar uchun obyekt saqlash (S3 kabi) va bazada havola saqlash odatda to'g'ri.
- `EXTERNAL` ni "tezroq" deb hamma joyda qo'ymang. U siqishni o'chiradi, ya'ni jadval va backup kattalashadi va qiymatni to'liq o'qiganda ko'proq disk va tarmoq trafigi. Faqat siqilmaydigan (rasm, allaqachon siqilgan) yoki qisman o'qiladigan ustunlarda foyda beradi. `PLAIN` ni katta qiymatli ustunga o'rnatsangiz, qator `MaxHeapTupleSize` (8160 bayt) dan oshganda yozuv xato beradi.
- `toast_tuple_target` ni oshirishni "TOAST'dan qutulish" deb o'ylamang. Qatorlar sahifada kattaroq joy egallaydi, bir sahifaga kam qator sig'adi, buffer keshi samaradorligi tushadi, HOT update uchun joy ham kam qoladi. Default odatda yaxshi: hujjat ham shuni aytadi.
- Tez-tez yangilanadigan katta `jsonb` ni bitta ustunda saqlash. Har o'zgarish butun qiymatni qayta yozadi va TOAST jadvalida bloat hosil qiladi. Tez o'zgaradigan maydonlarni oddiy ustunlarga chiqaring.
- `SET STORAGE` ni mavjud jadvalga o'zgartirib, eski qiymatlar o'zgargan deb o'ylamang: faqat yangi yozuvlarga ta'sir qiladi.

## Production'da

TOAST bilan bog'liq kuzatiladigan narsalar:

- Hajmni bo'lib o'lchang: `pg_relation_size(rel)` (asosiy), `pg_relation_size(reltoastrelid)` (TOAST), `pg_indexes_size(rel)` (indekslar), `pg_total_relation_size(rel)` (hammasi). Jadvalning asosiy qismi kichik, TOAST katta bo'lsa, so'rovlar nega sekin ekanini detoast ko'rsatadi.
- Sekin so'rovda `EXPLAIN (ANALYZE, BUFFERS)` ni ishlating: skan tugunida buffer kam, yuqoridagi tugunda ko'p bo'lsa, vaqt detoast'ga ketyapti. Katta ustunlarni so'rovdan chiqaring.
- TOAST jadvali ham bloat bo'ladi: katta ustun tez-tez o'zgarsa, eski chunk'lar to'planadi. TOAST jadvallarini autovacuum ham ko'radi, `pg_stat_all_tables` da `pg_toast` sxemasi bilan ko'rinadi. `toast.` prefiksli storage parametrlari bilan ularning autovacuum sozlamalarini alohida boshqarish mumkin (35-darsda).
- Siqish usulini `default_toast_compression` bilan yoki ustun bo'yicha belgilang. PostgreSQL 19 da default `lz4`. Eski qiymatlar o'z usulida qoladi, shuning uchun usulni almashtirgandan keyin jadvalda aralash holat bo'ladi (`pg_column_compression` bilan sanang).
- Indeks yaratish xatosi `index row size ... exceeds btree` uzun ustun uchun xesh yoki prefiks bo'yicha ifodali indeksni talab qiladi.

## Xulosa

- Tuple sahifalar orasida bo'linmaydi, shuning uchun qator 2 KB (`TOAST_TUPLE_THRESHOLD`, 8 KB sahifada 2032 bayt) dan oshganda TOAST ustun qiymatlarini siqadi va/yoki TOAST jadvaliga ko'chiradi.
- Tashqi qiymat jadvalga biriktirilgan `pg_toast.pg_toast_<oid>` jadvalida 1996 baytlik chunk'lar bo'lib turadi; asosiy tuple'da 18 baytlik pointer qoladi (qiymat hajmiga bog'liq emas) va `HEAP_HASEXTERNAL` bayrog'i o'rnatiladi.
- To'rt strategiya: `PLAIN`, `EXTENDED` (default, avval siqadi, keyin tashqariga), `EXTERNAL` (siqishsiz, qisman o'qish uchun), `MAIN`. `SET STORAGE` faqat yangi qiymatlarga ta'sir qiladi. PostgreSQL 19 da default siqish usuli `lz4`.
- UPDATE'da o'zgarmagan tashqi qiymat qayta yozilmaydi; o'zgargan qiymat butunlay yangi chunk'lar bilan yoziladi va eskilari VACUUM kutadi.
- Detoast narxi qiymatni ishlatgan tugunda ko'rinadi (`EXPLAIN (ANALYZE, BUFFERS)`): `SELECT *` va `length(body)` kabi ifodalar TOAST jadvalini o'qiydi, `count(id)` o'qimaydi.
- Indeks yozuvi uchun TOAST faqat siqadi, tashqariga chiqarmaydi: uzun qiymatni to'g'ridan-to'g'ri B-tree'ga qo'yib bo'lmaydi. Keyingi dars: free space map va visibility map.
