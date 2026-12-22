---
n: 47
slug: indeks-yaratish
title: "Indeks yaratish: CREATE INDEX CONCURRENTLY va REINDEX"
summary: "Oddiy CREATE INDEX jadvalga SHARE lock qo'yib yozuvlarni bloklaydi. CREATE INDEX CONCURRENTLY ikki marta skanerlaydi, tranzaksiyalarni kutadi, tranzaksiya ichida ishlamaydi va xato bo'lsa INVALID indeks qoldiradi (indisready, indisvalid). REINDEX va REINDEX CONCURRENTLY (_ccnew va _ccold indekslar), bloat'ni REINDEX bilan qaytarish, exclusion constraint va partitsiyalangan jadval cheklovlari, pg_stat_progress_create_index fazalari, parallel build va maintenance_work_mem."
duration: 55
sources:
  - id: pg-createindex
    note: "CREATE INDEX: Building Indexes Concurrently bo'limi (ikki skanerlash, mavjud tranzaksiyalarni kutish, invalid indeks, tranzaksiya bloki ichida ishlamasligi, partitsiyalangan jadvallar), parallel build va maintenance_work_mem, fillfactor"
  - id: pg-indexes
    note: "Indexes bobi: indeks yaratish xarajati, ortiqcha indekslar va ularning yozuvga ta'siri; qaysi indeks turlarida unique va ko'p ustun mumkinligi"
  - id: rogov
    note: "Kitobning indeks yaratish va qulflar haqidagi qismlari (PostgreSQL 14 bo'yicha) fon sifatida; fazalar, qulf rejimlari va holatlar 19 hujjati (create_index.sgml, reindex.sgml, monitoring.sgml, mvcc.sgml), manba kodi (indexcmds.c) va laboratoriya bilan qayta tekshirilgan"
quiz:
  - q: "Production'da 80 million qatorli jadvalga oddiy CREATE INDEX (CONCURRENTLY'siz) boshlandi. 40 daqiqa davomida jadval bilan nima bo'ladi?"
    options:
      - "Hamma so'rovlar, o'qish ham yozish ham, indeks tayyor bo'lguncha kutadi"
      - "SELECT'lar ishlaydi, INSERT, UPDATE va DELETE esa tugaguncha kutib turadi"
      - "Hech narsa bloklanmaydi: indeks fonda quriladi, yozuvlar davom etadi"
      - "UPDATE'lar kutadi, INSERT va DELETE esa eski qatorlarga tegmay o'tadi"
    answer: 1
    explain: "Oddiy CREATE INDEX jadvalga SHARE lock oladi (laboratoriyada pg_locks'da ShareLock ko'rindi). SHARE lock ROW EXCLUSIVE bilan to'qnashadi, ya'ni har qanday INSERT, UPDATE va DELETE kutadi. Lekin SELECT oladigan ACCESS SHARE bilan to'qnashmaydi: o'qish davom etadi. Ya'ni yozuv bloklanadi, o'qish yo'q."
  - q: "CREATE INDEX CONCURRENTLY orders_idx ON orders (customer_id) oddiy BEGIN ... COMMIT bloki ichida yuborildi. Natija?"
    options:
      - "Indeks yaratiladi, lekin COMMIT'gacha boshqa sessiyalarga ko'rinmaydi"
      - "Tranzaksiya avtomatik commit qilinib, indeks undan alohida yaratiladi"
      - "CONCURRENTLY e'tiborsiz qoldirilib, oddiy indeks yaratib yuboriladi"
      - "Xato: bu buyruq tranzaksiya bloki ichida bajarilishi mumkin emas"
    answer: 3
    explain: "CONCURRENTLY bir nechta tranzaksiyadan iborat (katalog yozuvi, ikki skanerlash, kutishlar), shuning uchun u tranzaksiya bloki ichida bajarilmaydi va PostgreSQL xato beradi (laboratoriyada ham shu xato chiqdi). Bu migratsiya vositalari uchun muhim: ularni tranzaksiyasiz rejimda ishga tushirish kerak. Oddiy CREATE INDEX esa bloki ichida mumkin."
  - q: "CREATE UNIQUE INDEX CONCURRENTLY users_email_uq xato bilan tugadi (could not create unique index ... is duplicated). Keyin pg_index'da users_email_uq: indisvalid = f, indisready = f. Indeks haqida nima to'g'ri?"
    options:
      - "Planner uni ishlatmaydi: DROP qilib, dublikatlarni tuzatib qayta yaratish kerak"
      - "Indeks aslida yaratilmagan, pg_index'da eskirgan yozuv qolgan va zarari yo'q"
      - "Planner uni dublikatsiz qatorlar uchun ishlataveradi, qolganlari heap'dan olinadi"
      - "Dublikatlarni tuzatib, ALTER INDEX ... VALIDATE bilan tasdiqlash kifoya qiladi"
    answer: 0
    explain: "Xato bo'lsa CONCURRENTLY o'zi tozalay olmaydi: katalogda INVALID indeks qoladi. Planner uni ishlatmaydi (laboratoriyada Seq Scan chiqdi), chunki u to'liq bo'lmasligi mumkin. Hujjat tavsiyasi: DROP INDEX va qayta urinish yoki REINDEX INDEX CONCURRENTLY. Xato keyingi fazada chiqib, indeks indisready = t holatida qolgan bo'lsa, u har INSERT va UPDATE'da yangilanib, narx ham qo'shadi, shuning uchun INVALID indeksni qoldirmang. ALTER INDEX ... VALIDATE degan buyruq yo'q."
  - q: "CREATE INDEX CONCURRENTLY soatlab 'waiting for writers before build' fazasida turibdi. Sabab nima bo'lishi mumkin va qayerdan ko'riladi?"
    options:
      - "Disk to'lib, qurilish to'xtab qolgan: df va server logidagi xatodan ko'riladi"
      - "Indeks juda katta: pg_stat_progress_create_index'da blocks_done sekin o'smoqda"
      - "Jadvalga yozgan eski tranzaksiya tugamagan: current_locker_pid uni ko'rsatadi"
      - "autovacuum jadvalni qulflab turibdi: pg_stat_progress_vacuum'dan ko'riladi"
    answer: 2
    explain: "CONCURRENTLY har skanerlashdan oldin jadvalni yozishi mumkin bo'lgan mavjud tranzaksiyalar tugashini kutadi. Bu faza lockers_total, lockers_done va current_locker_pid ustunlarini to'ldiradi: shu pid'ni pg_stat_activity'dan toping. Odatda sabab uzoq yoki idle in transaction holatida qolgan tranzaksiya (28-darsda). Disk to'lishi bu faza emas, blocks_done esa 'building index' fazasiga tegishli."
  - q: "t jadvalidan qatorlarning 90 foizi tasodifiy joylardan o'chirildi, VACUUM bajarildi, indeks fayli esa 2,2 MB bo'lib qoldi. Nega VACUUM uni qisqartirmadi va REINDEX nima qiladi?"
    options:
      - "VACUUM indekslarga tegmaydi: o'lik yozuvlarni REINDEX birinchi bo'lib o'chiradi"
      - "Yarim bo'sh sahifalar birlashtirilmaydi, REINDEX esa indeksni yangidan quradi"
      - "Indeks avtomatik qisqaradi, lekin autovacuum keyingi safar o'tgandan so'ng"
      - "REINDEX korrupsiyani tuzatadi, hajm esa VACUUM FREEZE bilangina qisqaradi"
    answer: 1
    explain: "VACUUM indeks tuple'larini o'chiradi (30-darsda), lekin yarim bo'sh sahifalarni birlashtirmaydi; faqat to'liq bo'shagan sahifalar qayta ishlatiladi va fayl odatda operatsion tizimga qaytmaydi. Laboratoriyada indeks 2260992 baytligicha qoldi, REINDEX'dan keyin 245760 bayt. Hujjat bloat bo'lgan indeks uchun REINDEX'ni tavsiya qiladi."
  - q: "REINDEX INDEX CONCURRENTLY orders_idx jarayoni uzilib, katalogda orders_idx_ccnew nomli INVALID indeks qoldi. Nima qilish kerak?"
    options:
      - "Eski orders_idx'ni o'chirish, to'liqroq bo'lgan ccnew nusxasini qoldirish"
      - "ccnew'ni ALTER INDEX bilan orders_idx deb qayta nomlab, ishga tushirish"
      - "Hech narsa qilmaslik: keyingi autovacuum ccnew indeksini o'zi o'chiradi"
      - "ccnew'ni DROP INDEX qilib, REINDEX CONCURRENTLY'ni qayta urinib ko'rish"
    answer: 3
    explain: "REINDEX CONCURRENTLY yangi vaqtinchalik indeksni _ccnew qo'shimchasi bilan yaratadi, so'ng nomlarni almashtiradi. _ccnew qolgan bo'lsa, u to'liq emas: DROP INDEX qilib qayta urinish tavsiya etiladi. _ccold esa aksincha, asl indeks (almashtirishdan keyin o'chirib bo'lmagan), rebuild muvaffaqiyatli: uni shunchaki o'chiriladi."
  - q: "events ustida partitsiyalangan jadval, katta partitsiyalar. Production'da indeksni yozuvlarni bloklamasdan qanday qo'shish mumkin?"
    options:
      - "Har partitsiyada CONCURRENTLY, so'ng parent'da oddiy CREATE INDEX bilan biriktirish"
      - "Parent jadvalda CREATE INDEX CONCURRENTLY: u partitsiyalarni navbat bilan quradi"
      - "Parent'ga oddiy CREATE INDEX berish: partitsiyalarda u yozuvlarni bloklamaydi"
      - "Bu mumkin emas: partitsiyalangan jadvalga indeks ACCESS EXCLUSIVE bilan quriladi"
    answer: 0
    explain: "Hujjatga ko'ra partitsiyalangan jadvalda CONCURRENTLY hozircha qo'llanmaydi. Yo'l: har partitsiyada alohida CONCURRENTLY, keyin parent'da oddiy CREATE INDEX: u mos indekslarni topib biriktiradi va faqat metadata operatsiyasi bo'ladi, shuning uchun yozuv bloklanishi juda qisqa."
task:
  title: "Bloat bo'lgan indeksni bloklamasdan qayta qurish"
  prompt: |
    `t` jadvalidagi `t_id` indeksi bloat bo'lgan: qatorlarning 90 foizi o'chirilgan va VACUUM bajarilgan, lekin indeks fayli hanuz eski hajmda. Starter indeksning hozirgi holatini (`oid`, `relfilenode`, baytlar) `index_before` jadvaliga yozib qo'ygan.

    Vazifa: `t_id` indeksini yozuvlarni bloklamasdan qayta quring (`REINDEX ... CONCURRENTLY`). Natijada indeks nomi o'zgarmasin, u valid bo'lsin, hajmi avvalgisining to'rtdan bir qismidan kichik bo'lsin, katalogda `_ccnew` yoki `_ccold` qoldiqlari bo'lmasin va jadvaldagi qatorlar o'zgarmasin. Tekshiruv `pg_index`, `pg_class` va `index_before` jadvalini taqqoslaydi: `CONCURRENTLY` ishlatilganini indeks `oid`'ining o'zgargani ko'rsatadi.
  lang: sql
  starter: |
    create table t as
    select i as id, md5(i::text) as k from generate_series(1, 100000) i;
    create index t_id on t (id);
    delete from t where id % 10 <> 0;
    vacuum t;

    create table index_before as
    select c.oid as index_oid, c.relfilenode, pg_relation_size(c.oid) as bytes
    from pg_class c where c.relname = 't_id';

    -- Shu yerdan pastga yozing: t_id ni bloklamasdan qayta quring.

    select c.relname, i.indisvalid, pg_relation_size(c.oid) as bytes
    from pg_index i join pg_class c on c.oid = i.indexrelid
    where i.indrelid = 't'::regclass;
  solution: |
    create table t as
    select i as id, md5(i::text) as k from generate_series(1, 100000) i;
    create index t_id on t (id);
    delete from t where id % 10 <> 0;
    vacuum t;

    create table index_before as
    select c.oid as index_oid, c.relfilenode, pg_relation_size(c.oid) as bytes
    from pg_class c where c.relname = 't_id';

    -- Shu yerdan pastga yozing: t_id ni bloklamasdan qayta quring.
    reindex index concurrently t_id;

    select c.relname, i.indisvalid, pg_relation_size(c.oid) as bytes
    from pg_index i join pg_class c on c.oid = i.indexrelid
    where i.indrelid = 't'::regclass;
  solutionNotes: |
    - `REINDEX INDEX CONCURRENTLY` yangi indeksni alohida nom bilan (`_ccnew`) quradi, so'ng nomlarni almashtirib eskisini o'chiradi. Shuning uchun indeksning `oid`'i o'zgaradi, nomi esa saqlanadi. Oddiy `REINDEX INDEX` esa `oid`'ni saqlab faqat `relfilenode`'ni almashtiradi va jadvalga SHARE lock qo'yadi (yozuvlar bloklanadi).
    - Hajm kamayadi, chunki yangi indeks faqat tirik 10 000 yozuvdan qurilgan. VACUUM esa yarim bo'sh sahifalarni birlashtirmagani uchun indeksni qisqartirmagan edi.
    - `REINDEX CONCURRENTLY` tranzaksiya bloki ichida ishlamaydi: migratsiya vositasida alohida, tranzaksiyasiz buyruq sifatida bajaring.
    - Muvaffaqiyatli tugagach katalogda faqat bitta valid indeks qoladi. Xato bo'lsa `_ccnew` INVALID bo'lib qolardi va uni `DROP INDEX` bilan tozalash kerak bo'lardi.
  checklist:
    - "t_id nomi saqlangan va indeks valid"
    - "REINDEX ... CONCURRENTLY ishlatilgan (indeks oid'i o'zgargan)"
    - "indeks hajmi avvalgisining 1/4 qismidan kichik"
    - "jadvalda aynan bitta indeks bor, _ccnew va _ccold qoldiqlari yo'q"
    - "jadvaldagi qatorlar soni o'zgarmagan (10000)"
---

## Muammo

80 million qatorli `orders` jadvali, productionda ishlab turibdi. Yangi hisobot uchun `customer_id` ustida indeks kerak. Siz `CREATE INDEX orders_customer_idx ON orders (customer_id)` ni yuborasiz va 25 daqiqadan keyin monitoring xato oqimini ko'rsatadi: to'lov servisi `INSERT INTO orders` da to'xtab qolgan, ulanishlar pool'i tugagan. Sabab: indeks qurilishi butun vaqt davomida jadvalga yozishni to'xtatgan.

Ikkinchi, teskari vaziyat: jadval yillar davomida o'zgargan, ommaviy o'chirishlardan keyin indeks fayli jadvalning o'zidan katta bo'lib qolgan, `VACUUM` esa uni qisqartirmaydi. Indeksni qayta qurish kerak, lekin yana yozuvlarni bloklamasdan.

Ikkala holat bitta savol: indeksni ishlab turgan tizimda xavfsiz yaratish va qayta qurish. Buning vositalari `CREATE INDEX CONCURRENTLY` va `REINDEX CONCURRENTLY`, ularning narxi va ular qoldiradigan xatolar (INVALID indeks) bu darsning mavzusi. Qulf rejimlarining umumiy rasmi 65-darsda, migratsiyalarda lock queue haqida 70-darsda.

## Asosiy g'oya

### Oddiy CREATE INDEX nima qiladi

Oddiy `CREATE INDEX` jadvalga `SHARE` lock oladi va jadvalni bir marta skanerlab indeksni quradi. `SHARE` lock `ROW EXCLUSIVE` bilan to'qnashadi: `INSERT`, `UPDATE` va `DELETE` qurilish tugaguncha kutadi. `SELECT` esa `ACCESS SHARE` oladi va to'qnashmaydi, shuning uchun o'qish davom etadi. Katta jadvalda qurilish soatlab cho'zilishi mumkin, shuning uchun productionda yozuvlarni bunday bloklash qabul qilinmaydi.

Ikki xil buyruq parallel ishlay oladi: bir nechta oddiy `CREATE INDEX` bir jadvalda bir vaqtda bajariladi (ikkalasi ham `SHARE`, ular to'qnashmaydi). Oddiy `CREATE INDEX` tranzaksiya bloki ichida ham ishlaydi: bu migratsiyalarda qulay, lekin lock'ni tranzaksiya oxirigacha ushlab turadi.

### CREATE INDEX CONCURRENTLY

`CONCURRENTLY` yozuvlarni bloklamaydi, buning uchun ish ko'proq: jadvalni ikki marta skanerlaydi va mavjud tranzaksiyalarni kutadi. U `SHARE UPDATE EXCLUSIVE` lock oladi: bu lock `ROW EXCLUSIVE` bilan to'qnashmaydi, lekin o'zi bilan to'qnashadi, shuning uchun bir jadvalda faqat bitta `CONCURRENTLY` qurilishi ishlay oladi. Lock jadval sxemasini o'zgartirishni (ko'p `ALTER TABLE` ni) va `VACUUM` bilan `ANALYZE` ni ham to'xtatadi.

Bosqichlar (hujjat va `indexcmds.c` bo'yicha):

1. Indeks katalogga `indisready = false` va `indisvalid = false` bilan yoziladi, tranzaksiya commit qilinadi. Hozir hech kim indeksga yozmaydi.
2. Jadvalga yozishi mumkin bo'lgan barcha mavjud tranzaksiyalar tugashini kutadi (`waiting for writers before build`).
3. Birinchi skanerlash: indeks mavjud qatorlardan quriladi (`building index`). Keyin `indisready = true`: endi yangi `INSERT` va `UPDATE`lar indeksni ham yangilaydi.
4. Yana mavjud yozuvchilarni kutadi (`waiting for writers before validation`).
5. Ikkinchi skanerlash (validation): birinchi skanerlash paytida kelib, indeksga tushmagan qatorlar topilib qo'shiladi.
6. Ikkinchi skanerlashdan oldin boshlangan snapshot'lar ushlab turgan barcha tranzaksiyalar tugashini kutadi (`waiting for old snapshots`). Shundan keyingina `indisvalid = true`, planner indeksdan foydalana oladi.

```mermaid
sequenceDiagram
    participant C as CREATE INDEX CONCURRENTLY
    participant T as Boshqa tranzaksiyalar
    C->>C: katalogga yozadi: ready=false, valid=false
    C->>T: yozuvchilar tugashini kutadi
    C->>C: 1-skanerlash: indeks quriladi
    C->>C: ready=true (yozuvlar indeksni yangilaydi)
    C->>T: yozuvchilar tugashini kutadi
    C->>C: 2-skanerlash: yetishmagan qatorlar qo'shiladi
    C->>T: eski snapshot'lar tugashini kutadi
    C->>C: valid=true
```

Natija: oddiy `CREATE INDEX` dan sekinroq, jami ish ko'proq, lekin yozuvlar to'xtamaydi. Hujjat ogohlantiradi: eng yomon holatda indeks, qurilish boshlanishidan oldin boshlangan tranzaksiyalar tugamaguncha ishlatilmaydi.

### REINDEX

`REINDEX` mavjud indeksni jadvaldagi ma'lumotdan qayta quradi. Uch sabab: indeks buzilgan (korrupsiya, 81-darsda), indeks bloat bo'lgan (ko'p bo'sh yoki yarim bo'sh sahifa) yoki storage parametr (`fillfactor`) o'zgargan va to'liq kuchga kirishi kerak. Oddiy `REINDEX INDEX` jadvalga `SHARE`, indeksga `ACCESS EXCLUSIVE` lock oladi: yozuvlar bloklanadi va shu indeksni ishlatadigan so'rovlar ham kutadi. `REINDEX CONCURRENTLY` esa `CREATE INDEX CONCURRENTLY` kabi ikki skanerlash va kutishlar bilan yangi indeksni yonma-yon quradi, so'ng ularning nomlarini almashtiradi.

## Chuqurroq: holatlar, qoldiqlar va cheklovlar

### pg_index bayroqlari

Indeks holatini ikki bayroq belgilaydi:

| Bayroq | Ma'nosi |
| --- | --- |
| `indisready` | indeks yangi qatorlarni qabul qiladi: `INSERT` va `UPDATE` uni yangilaydi |
| `indisvalid` | indeks to'liq va planner uni so'rovlarda ishlatishi mumkin |

Normal indeks ikkalasi ham `true`. Qurilish paytida `ready` oldin, `valid` oxirida `true` bo'ladi. Muvaffaqiyatsiz `CONCURRENTLY` indeksni `valid = false` holatida qoldiradi. psql `\d` bunday indeksni `INVALID` deb ko'rsatadi. Bunday indeks so'rovlarda ishlatilmaydi, lekin yozuvlar uni baribir yangilashi mumkin: ortiqcha narx. Tavsiya: `DROP INDEX` va qayta urinish (yoki `REINDEX INDEX CONCURRENTLY`).

Unique indeksda nozik joy bor: ikkinchi skanerlash boshlanganda unique cheklov boshqa tranzaksiyalarga nisbatan allaqachon amal qiladi. Ya'ni indeks hali ishlatilmasa ham, dublikat yozishga urinish xato berishi mumkin. Skanerlash muvaffaqiyatsiz tugasa ham, INVALID indeks cheklovni ushlab turadi.

### REINDEX CONCURRENTLY fazalari va qoldiqlar

`REINDEX CONCURRENTLY` yangi vaqtinchalik indeksni katalogga qo'shadi (nomiga `_ccnew` qo'shiladi), uni quradi, to'ldirmagan qatorlarni ikkinchi skanerlashda qo'shadi, cheklovlarni yangi indeksga o'tkazadi, nomlarni almashtiradi va eskisini o'chiradi. Eski indeks `indisready = false` qilinadi, keyin tushiriladi. Shu sababli indeksning `oid`'i o'zgaradi (oddiy `REINDEX` esa `oid`'ni saqlab `relfilenode`'ni almashtiradi).

Jarayon uzilsa, qoldiq INVALID indekslar qoladi:

- `_ccnew` qoldig'i: vaqtinchalik nusxa to'liq emas. `DROP INDEX` qiling va `REINDEX CONCURRENTLY` ni qayta urining.
- `_ccold` qoldig'i: asl indeks, almashtirishdan keyin o'chirib bo'lmagan. Rebuild muvaffaqiyatli, shunchaki `DROP INDEX` qiling.
- Nomlar unikal bo'lishi uchun oxiriga raqam qo'shilishi mumkin (`_ccnew1`, `_ccold2`).

`INVALID` indeksni faqat `REINDEX INDEX` yordamida concurrent qayta qurish mumkin (jadval yoki schema darajasida emas).

### Cheklovlar

- `CONCURRENTLY` tranzaksiya bloki ichida ishlamaydi (`CREATE INDEX` ham, `REINDEX` ham).
- Bir jadvalda bir vaqtda bitta concurrent qurilish.
- Partitsiyalangan jadvalda `CREATE INDEX CONCURRENTLY` hozircha qo'llanmaydi. Yo'l: har partitsiyada alohida `CONCURRENTLY`, keyin parent'da oddiy `CREATE INDEX`: u mavjud indekslarni biriktiradi va bu faqat metadata operatsiyasi bo'ladi.
- Exclusion constraint indekslarini concurrent qayta qurib bo'lmaydi: indeks nomi bilan so'ralsa xato, jadval yoki baza darajasida so'ralsa o'tkazib yuboriladi. `REINDEX SYSTEM` ham `CONCURRENTLY` bilan ishlamaydi.
- Uzun `REINDEX` boshqa jadvallardagi `VACUUM` ning tozalay oladigan qatorlariga ta'sir qiladi, har uzoq tranzaksiya kabi (27-28 darslar).

### Parallel build va xotira

B-tree, GIN va BRIN indekslari parallel qurilishi mumkin: bir nechta worker jadvalni birga skanerlaydi. `maintenance_work_mem` har qurilish operatsiyasi uchun umumiy chegarani beradi (qancha worker bo'lishidan qat'i nazar), parallel worker uchun kamida 32MB ulush kerak. Jadvalga `parallel_workers` storage parametri berilsa, worker soni narx modeliga emas shu qiymatga bog'lanadi; 0 qilsangiz parallel qurish o'chadi. Laboratoriyada parallel worker yo'q, shuning uchun bu yerda qurilish bitta jarayonda.

### Jarayonni kuzatish

Har `CREATE INDEX` va `REINDEX` bajarilayotganda `pg_stat_progress_create_index` da ularning backend'i uchun bitta qator bor. Asosiy ustunlar: `command` (CREATE INDEX, CREATE INDEX CONCURRENTLY, REINDEX, REINDEX CONCURRENTLY), `phase`, kutish fazalari uchun `lockers_total`, `lockers_done`, `current_locker_pid`, qurish va validatsiya uchun `blocks_total` va `blocks_done`, `tuples_total` va `tuples_done`. Fazalar tartibi: `initializing`, `waiting for writers before build`, `building index`, `waiting for writers before validation`, `index validation: scanning index`, `index validation: sorting tuples`, `index validation: scanning table`, `waiting for old snapshots`; `REINDEX CONCURRENTLY` oxirida `waiting for readers before marking dead` va `waiting for readers before dropping` ham bor.

## Misol: laboratoriyada indeks yaratish

Avval qulflar. Tranzaksiya ichida oddiy `CREATE INDEX` va `REINDEX` ni bajarib, o'zimizning qulflarimizni `pg_locks` da ko'ramiz. So'ng `CONCURRENTLY` ni tranzaksiya ichida chaqirib ko'ramiz.

```pg run
create table orders as
select i as id, i % 1000 as customer_id, (i * 7) % 100 as qty from generate_series(1, 50000) i;

begin;
create index orders_cust on orders (customer_id);
select c.relname, l.mode from pg_locks l join pg_class c on c.oid = l.relation
where c.relname in ('orders', 'orders_cust') order by c.relname, l.mode;
commit;

begin;
reindex index orders_cust;
select c.relname, l.mode from pg_locks l join pg_class c on c.oid = l.relation
where c.relname in ('orders', 'orders_cust') order by c.relname, l.mode;
commit;

begin;
create index concurrently orders_cust2 on orders (customer_id);
rollback;
begin;
reindex index concurrently orders_cust;
rollback;

create index concurrently orders_cust2 on orders (customer_id);
select indexrelid::regclass as idx, indisvalid, indisready, indislive
from pg_index where indrelid = 'orders'::regclass order by 1;
```

```text
 relname     | mode
-------------+---------------------
 orders      | ShareLock
 orders_cust | AccessExclusiveLock
(2 rows)

 relname     | mode
-------------+---------------------
 orders      | ShareLock
 orders_cust | AccessExclusiveLock
(2 rows)

ERROR: CREATE INDEX CONCURRENTLY cannot run inside a transaction block

ERROR: REINDEX CONCURRENTLY cannot run inside a transaction block

 idx          | indisvalid | indisready | indislive
--------------+------------+------------+-----------
 orders_cust  | t          | t          | t
 orders_cust2 | t          | t          | t
(2 rows)
```

Oddiy `CREATE INDEX` jadvalga `ShareLock` oladi, yangi indeksga `AccessExclusiveLock`. `REINDEX INDEX` ham xuddi shu: jadvalga `ShareLock` (yozuvlar bloklanadi, `SELECT` esa o'tadi) va indeksga `AccessExclusiveLock` (shu indeksni ishlatmoqchi bo'lgan so'rov kutadi). Ikkala `CONCURRENTLY` buyrug'i tranzaksiya ichida xato beradi. Tranzaksiyadan tashqarida `CREATE INDEX CONCURRENTLY` o'tadi va indeks `valid`, `ready` va `live`.

Endi eng ko'p uchraydigan xato: unique indeks yaratishda dublikat topiladi.

```pg run
create table users as
select i as id, 'user' || (i % 40000) || '@example.com' as email from generate_series(1, 50000) i;

create unique index concurrently users_email_uq on users (email);

select indexrelid::regclass as idx, indisvalid, indisready, indisunique
from pg_index where indrelid = 'users'::regclass;

vacuum analyze users;
explain (costs off) select id from users where email = 'user7@example.com';

drop index users_email_uq;
delete from users where id > 40000;
create unique index concurrently users_email_uq on users (email);

select indexrelid::regclass as idx, indisvalid, indisready, indisunique
from pg_index where indrelid = 'users'::regclass;
explain (costs off) select id from users where email = 'user7@example.com';

reindex index concurrently users_email_uq;
select indexrelid::regclass as idx, indisvalid from pg_index where indrelid = 'users'::regclass;
```

```text
ERROR: could not create unique index "users_email_uq"
DETAIL: Key (email)=(user1000@example.com) is duplicated.

 idx            | indisvalid | indisready | indisunique
----------------+------------+------------+-------------
 users_email_uq | f          | f          | t
(1 row)

Seq Scan on users
  Filter: (email = 'user7@example.com'::text)

 idx            | indisvalid | indisready | indisunique
----------------+------------+------------+-------------
 users_email_uq | t          | t          | t
(1 row)

Index Scan using users_email_uq on users
  Index Cond: (email = 'user7@example.com'::text)

 idx            | indisvalid
----------------+------------
 users_email_uq | t
(1 row)
```

`email` 50 000 qatorda faqat 40 000 xil qiymat, dublikat bor. Buyruq `could not create unique index` xatosini beradi, `DETAIL` da dublikat kalit ko'rinadi. Lekin buyruq indeksni yo'q qilmaydi: katalogda `users_email_uq` qoladi va `indisvalid` = f, `indisready` = f. Planner uni ishlatmaydi: so'rov `Seq Scan`. Davolash: indeksni `DROP` qilish, dublikatlarni tuzatish (bu yerda ortiqcha qatorlarni o'chirish) va qayta yaratish. Ikkinchi urinishda indeks `valid` va so'rov `Index Scan`. Oxirgi `REINDEX INDEX CONCURRENTLY` valid indeksni bloklamasdan almashtiradi.

Endi bloat. 100 000 qator, `id` ustida B-tree; 90 foiz qator har o'ninchi bo'lmagan joylardan o'chiriladi.

```pg run
create table t as select i as id, md5(i::text) as k from generate_series(1, 100000) i;
create index t_id on t (id);
select pg_relation_size('t_id') as bytes, pg_relation_size('t_id') / 8192 as pages;

delete from t where id % 10 <> 0;
vacuum t;
select count(*) as live_rows from t;
select pg_relation_size('t_id') as bytes_after_vacuum;

create table before as select oid as index_oid, relfilenode from pg_class where relname = 't_id';
reindex index t_id;
select pg_relation_size('t_id') as bytes_after_reindex;
select (select relfilenode from before) <> relfilenode as filenode_changed,
       (select index_oid from before) = oid as same_oid
from pg_class where relname = 't_id';

reindex index concurrently t_id;
select (select index_oid from before) = oid as same_oid_after_concurrently
from pg_class where relname = 't_id';
select indexrelid::regclass as idx, indisvalid from pg_index where indrelid = 't'::regclass;
```

```text
 bytes   | pages
---------+-------
 2260992 | 276
(1 row)

 live_rows
-----------
 10000
(1 row)

 bytes_after_vacuum
--------------------
 2260992
(1 row)

 bytes_after_reindex
---------------------
 245760
(1 row)

 filenode_changed | same_oid
------------------+----------
 t                | t
(1 row)

 same_oid_after_concurrently
-----------------------------
 f
(1 row)

 idx  | indisvalid
------+------------
 t_id | t
(1 row)
```

Indeks avval 276 sahifa (2,26 MB). 90 foiz qator o'chirilib `VACUUM` bajarilgandan keyin ham ayni hajm: `VACUUM` o'lik indeks tuple'larini olib tashlaydi, lekin har barg sahifada tirik yozuvlar qolgani uchun sahifa bo'sh emas va fayl qisqarmaydi (bu B-tree'ning sahifalarni birlashtirmasligi, 37-38 darslar). `REINDEX` 10 000 tirik yozuvdan yangi indeks qurdi: 245 760 bayt (30 sahifa). Oddiy `REINDEX` `relfilenode`'ni almashtiradi, `oid` saqlanadi. `REINDEX CONCURRENTLY` esa yangi indeks yaratib nomlarni almashtiradi, shuning uchun `oid` o'zgaradi (`same_oid_after_concurrently` = f). Natijada bitta valid indeks qoladi.

### Mashq: bloat bo'lgan indeksni bloklamasdan qayta qurish

Starter `t_id` indeksining holatini `index_before` jadvalida saqlaydi. `t_id` ni bloklamasdan qayta quring.

```pg run
create table t as
select i as id, md5(i::text) as k from generate_series(1, 100000) i;
create index t_id on t (id);
delete from t where id % 10 <> 0;
vacuum t;

create table index_before as
select c.oid as index_oid, c.relfilenode, pg_relation_size(c.oid) as bytes
from pg_class c where c.relname = 't_id';

-- Shu yerdan pastga yozing: t_id ni bloklamasdan qayta quring.

select c.relname, i.indisvalid, pg_relation_size(c.oid) as bytes
from pg_index i join pg_class c on c.oid = i.indexrelid
where i.indrelid = 't'::regclass;
```

```pg test
select 't_id nomi saqlangan va indeks valid' as test,
       exists (select 1 from pg_index i join pg_class c on c.oid = i.indexrelid
               where c.relname = 't_id' and i.indrelid = 't'::regclass and i.indisvalid and i.indisready) as ok;
select 'indeks hajmi avvalgisining 1/4 qismidan kichik' as test,
       coalesce(pg_relation_size(to_regclass('t_id')) * 4 < (select bytes from index_before), false) as ok;
select 'relfilenode almashgan' as test,
       coalesce((select relfilenode from pg_class where relname = 't_id') <> (select relfilenode from index_before), false) as ok;
select 'CONCURRENTLY ishlatilgan: indeks oid''i o''zgargan' as test,
       coalesce((select oid from pg_class where relname = 't_id') <> (select index_oid from index_before), false) as ok;
select 'jadvalda aynan bitta indeks bor, qoldiqlar yo''q' as test,
       (select count(*) from pg_index where indrelid = 't'::regclass) = 1
       and not exists (select 1 from pg_class where relname like 't\_id\_cc%') as ok;
select 'jadvaldagi qatorlar o''zgarmagan' as test,
       (select count(*) from t) = 10000 as ok;
```

### Ikki sessiya: CONCURRENTLY nimani kutadi

Laboratoriya bitta sessiya, shuning uchun kutishni vaqt bo'yicha jadval bilan ko'rsatamiz. A sessiyasi jadvalga yozgan tranzaksiyani ochiq qoldirgan, B sessiyasi `CREATE INDEX CONCURRENTLY` ni boshlaydi, C sessiyasi esa kuzatadi va yozadi.

| Vaqt | Sessiya A | Sessiya B | Sessiya C |
| --- | --- | --- | --- |
| t1 | `BEGIN; UPDATE orders SET qty = qty WHERE id = 1;` | | |
| t2 | | `CREATE INDEX CONCURRENTLY orders_cust ON orders (customer_id);` kutadi | |
| t3 | | | `SELECT phase, lockers_total, lockers_done, current_locker_pid FROM pg_stat_progress_create_index;` natija: `waiting for writers before build`, 1, 0, A'ning pid'i |
| t4 | | | `INSERT INTO orders ...` kutmasdan bajariladi (B yozuvlarni bloklamaydi) |
| t5 | `COMMIT;` | davom etadi: `building index`, validation, `waiting for old snapshots` | |
| t6 | | `CREATE INDEX` tugaydi, indeks valid | |

Taqqoslash uchun oddiy `CREATE INDEX` bilan: B `CREATE INDEX orders_cust ON orders (customer_id)` ni boshlasa, C ning `INSERT` buyrug'i `SHARE` lock to'qnashuvi sababli B tugaguncha kutadi, `SELECT` esa o'tadi.

```sql
-- Sessiya C: kim kutilmoqda?
select p.pid, p.command, p.phase, p.lockers_total, p.lockers_done, p.current_locker_pid,
       a.state, a.xact_start, left(a.query, 60) as locker_query
from pg_stat_progress_create_index p
left join pg_stat_activity a on a.pid = p.current_locker_pid;
```

Natija real serverga bog'liq, shuning uchun bu yerda keltirilmagan: o'z bazangizda sinab ko'ring. `current_locker_pid` ko'rsatgan tranzaksiya odatda uzoq yoki `idle in transaction` holatida qolgan (28-darsda).

## Qachon qo'llamaslik kerak

- Jadval kichik yoki yozuvlar yo'q bo'lsa (test baza, texnik xizmat oynasi): oddiy `CREATE INDEX` tezroq va oddiyroq. `CONCURRENTLY` ikki marta skanerlaydi va soatlab kutishi mumkin.
- Migratsiya vositasi barcha buyruqlarni bitta tranzaksiyada bajarsa: `CONCURRENTLY` ishlamaydi. Bunday buyruqni tranzaksiyadan tashqarida, alohida migratsiya sifatida yuborish kerak (Prisma, Knex va boshqa vositalarda tranzaksiyani o'chirish sozlamasi bor).
- Concurrent qurilish xavfsiz emas deb o'ylamang, lekin natijasini tekshirmasdan ham qoldirmang: yakunda `indisvalid` ni tekshiring. Xato bo'lsa indeks INVALID qoladi va yozuvlarni sekinlashtirishi mumkin.
- `REINDEX`'ni "tezlashtirish uchun" muntazam ishlatmang. Hujjatga ko'ra B-tree bloat'i faqat ayrim kam uchraydigan hollarda yuzaga keladi; indeksni qayta qurish bloat sababi (masalan uzoq tranzaksiya) hal qilinmasa takrorlanadi (33-darsda).
- Exclusion constraint indekslari va tizim katalogi indekslari uchun `CONCURRENTLY` yo'q: ularni oddiy `REINDEX` bilan yozuv to'xtatilgan oynada qayta quring.
- `REINDEX CONCURRENTLY` ikki baravar joy talab qiladi (eski va yangi indeks birga bo'ladi): diskda joy bo'lganini tekshiring.

## Production'da

- Boshlashdan oldin: `pg_stat_activity` da `xact_start` eng eski bo'lgan tranzaksiyalarni va `idle in transaction` larni tekshiring. Ular `CONCURRENTLY` ni kuttiradi (28-darsda). `lock_timeout` ni `CREATE INDEX CONCURRENTLY` uchun qo'ymang: qisqa lock navbatida kutish kerak bo'lgan joylarda xavfsiz (70-darsda), lekin `CONCURRENTLY` ning o'zi uzoq kutadi.
- Jarayon: `pg_stat_progress_create_index` (`phase`, `blocks_done` / `blocks_total`, `current_locker_pid`).
- Tugaganidan keyin: `SELECT indexrelid::regclass, indisvalid, indisready FROM pg_index WHERE NOT indisvalid OR NOT indisready;` so'rovi bilan INVALID qoldiqlarni toping, nomida `_ccnew` yoki `_ccold` bo'lganlarni ham. Ularni `DROP INDEX CONCURRENTLY` bilan o'chiring.
- Xotira: katta qurilish oldidan sessiyada `SET maintenance_work_mem = '1GB'` (kerakli hajm serverga bog'liq), `max_parallel_maintenance_workers` ni tekshiring. Saralash xotirasi yetmasa diskka to'kiladi.
- Disk: qurilish vaqtinchalik fayl ishlatadi va `REINDEX CONCURRENTLY` indeks hajmicha qo'shimcha joy talab qiladi.
- Replikatsiya: indeks qurilishi WAL hosil qiladi va replikani orqada qoldirishi mumkin (82-darsda).
- Partitsiyalangan jadval: avval har partitsiyada `CONCURRENTLY`, so'ng parent'da oddiy `CREATE INDEX`.

## Xulosa

- Oddiy `CREATE INDEX` jadvalga `SHARE` lock qo'yadi: yozuv bloklanadi, o'qish yo'q. Productionda katta jadvalda `CREATE INDEX CONCURRENTLY` ishlating.
- `CONCURRENTLY` ikki marta skanerlaydi, mavjud yozuvchilarni va eski snapshot'larni kutadi, tranzaksiya ichida ishlamaydi. Kutish fazasida qotib qolsa, `pg_stat_progress_create_index.current_locker_pid` ga qarang.
- Xato qolsa INVALID indeks qoladi (`indisvalid = false`): planner uni ishlatmaydi, `indisready = true` bo'lsa yozuvlar uni yangilashda davom etadi. `DROP INDEX` va qayta urinish yoki `REINDEX INDEX CONCURRENTLY`.
- `REINDEX` bloat bo'lgan, buzilgan yoki parametri o'zgargan indeksni qayta quradi: `VACUUM` yarim bo'sh B-tree sahifalarini qisqartirmaydi. `REINDEX CONCURRENTLY` yangi `oid` bilan almashtiradi va `_ccnew` / `_ccold` qoldiqlari bo'lishi mumkin.
- Cheklovlar: partitsiyalangan jadvalda per-partition `CONCURRENTLY` va parent'da oddiy `CREATE INDEX`; exclusion constraint indekslari concurrent qayta qurilmaydi.
- `maintenance_work_mem` va parallel build qurilish tezligiga ta'sir qiladi; diskda joyni oldindan tekshiring.
