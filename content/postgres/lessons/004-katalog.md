---
n: 4
slug: katalog
title: "System catalog: pg_class, pg_attribute, OID va katalogdan o'qish"
summary: "PostgreSQL o'zi haqidagi ma'lumotni oddiy jadvallarda saqlaydi: pg_class (jadval, indeks, sequence, view), pg_attribute (ustunlar, manfiy attnum bilan tizim ustunlari), pg_constraint, pg_index va boshqalar. Hamma ob'ekt OID bilan bog'lanadi, regclass nomni OID ga aylantiradi. Katalog MVCC jadvali bo'lgani uchun DDL tranzaksiyali, DROP COLUMN esa fizik o'chirmaydi (attisdropped), relhasindex kabi bayroqlar kech yangilanadi. Laboratoriyada katalogdan o'qish va amaliy so'rovlar."
duration: 55
sources:
  - id: pg-catalogs
    note: "System Catalogs bobi: pg_class (relkind turlari, relfilenode, relpages va reltuples faqat planner uchun baho, relhasindex kabi bayroqlar kech yangilanishi), pg_attribute (attnum, manfiy tizim ustunlari, attisdropped, atthasmissing va attmissingval), umumiy (shared) kataloglar"
  - id: rogov
    note: "Katalog va ob'ekt identifikatorlari haqidagi qism (PostgreSQL 14 bo'yicha) fon sifatida; bu darsdagi har bir ustun, qiymat va natija 19 hujjati, manba kodi (transam.h, inval.c) va laboratoriya bilan qayta tekshirilgan"
  - id: suzuki
    note: "Database cluster va ob'ektlar (OID, katalog jadvallari) haqidagi tushuntirish; tafsilotlar 19 hujjati va kodiga qarab tekshirilgan"
quiz:
  - q: "Jadvalda faqat bitta indeks bor edi. DROP INDEX bajarilgach `select relhasindex from pg_class where oid = 'lone'::regclass` hamon `t` qaytardi. Nega?"
    options:
      - "DROP INDEX hali kuchga kirmagan: u indeksni navbatdagi checkpoint paytida o'chiradi"
      - "Bu PostgreSQL'dagi xato: relhasindex har qanday paytda aniq qiymat ko'rsatishi shart"
      - "Sessiyaning katalog keshi eskirgan: qayta ulangan mijoz darhol `f` qiymatini ko'radi"
      - "relhasindex kech yangilanadi: DROP INDEX uni o'chirmaydi, keyinroq VACUUM uni tozalaydi"
    answer: 3
    explain: "Hujjatga ko'ra pg_class dagi bir nechta bool bayroq 'lazily' ushlab turiladi: ular to'g'ri holatda rost ekani kafolatlanadi, lekin holat o'zgarganda darhol yolg'onga qaytmaydi. Laboratoriyada VACUUM'dan keyin relhasindex f bo'ldi. Shu sababli 'indeksi yo'q jadvallar' ni topishda bu bayroqqa tayanib bo'lmaydi: pg_index yoki pg_constraint dan foydalaning."
  - q: "`select attnum, attname from pg_attribute where attrelid = 'orders'::regclass` natijasida attnum = -1, -2, ..., -6 qatorlar chiqdi (ctid, xmin, cmin, xmax, cmax, tableoid). Ular nima?"
    options:
      - "Jadvalning tizim ustunlari: ular har bir jadvalda bor va manfiy raqamlar bilan yuritiladi"
      - "O'chirilgan ustunlarning qoldig'i: har DROP COLUMN navbatdagi manfiy raqamni oladi"
      - "Jadvalga bog'langan indekslarning ustunlari: ular manfiy raqam bilan ajratib ko'rsatiladi"
      - "TOAST jadvalining ustunlari: katta qiymatlar uchun asosiy jadvalga ulab qo'yilgan"
    answer: 0
    explain: "pg_attribute da har jadval uchun 1 dan boshlanadigan foydalanuvchi ustunlari va manfiy attnum bilan tizim ustunlari (ctid, xmin, xmax, tableoid va boshqalar) bor. relnatts faqat foydalanuvchi ustunlari sonini beradi. O'chirilgan ustun esa musbat attnum bilan qoladi va attisdropped = true bo'ladi. Tizim ustunlari tuple sarlavhasi bilan bog'liq (9-darsda). Tizim ustunlarini `select ctid, xmin from orders` kabi nomi bilan o'qish mumkin."
  - q: "`alter table orders drop column note` dan keyin pg_attribute da ustun qatori qoldi: attname = '........pg.dropped.4........', attisdropped = true, relnatts esa hali 5 (to'rtta ustun va o'chirilgan joy). Nega?"
    options:
      - "DROP COLUMN jadvalni yangidan yozadi, katalogdagi qator esa keyingi VACUUM'ni kutadi"
      - "Jadval qayta yozilmaydi: ustun katalogda 'dropped' deb belgilanadi, joyi esa qoladi"
      - "Katalogdan qator o'chirib bo'lmaydi: system catalog'lar faqat qo'shishni qo'llaydi"
      - "O'chirilgan ustun rollback uchun saqlanadi va tranzaksiya commit bo'lgach yo'qoladi"
    answer: 1
    explain: "Hujjatga ko'ra o'chirilgan ustun jadvalda fizik mavjud, lekin parser uni e'tiborsiz qoldiradi, atttypid nolga tushadi, attlen kabi maydonlar esa tuple'larni o'qishda kerak bo'lgani uchun saqlanadi. Jadval qayta yozilmaydi, shuning uchun DROP COLUMN tez, lekin joy darhol bo'shamaydi. Rollback bilan bog'liq emas: o'chirish commit bo'lgandan keyin ham qator turaveradi."
  - q: "`begin; create table t (a int); select count(*) from pg_class where relname = 't'; rollback;` birinchi count 1, rollbackdan keyin 0 berdi. Bu katalog haqida nimani isbotlaydi?"
    options:
      - "Katalog xotirada turadi va diskka yozilmaydi, shuning uchun rollback uni oson tiklaydi"
      - "Kataloglar MVCC qoidalariga bo'ysunadigan oddiy jadvallar, shuning uchun DDL tranzaksiyali"
      - "pg_class joriy sessiyaning vaqtinchalik ko'rinishi: u rollback'da avtomatik tozalanadi"
      - "Rollback jadval faylini diskdan o'chiradi, count 0 bo'lishining sababi katalogga bog'liq emas"
    answer: 1
    explain: "System catalog'lar ham heap jadvallari va ularning satrlari MVCC bo'yicha ko'rinadi. CREATE TABLE tranzaksiya ichida katalogga qator yozadi, abort bo'lsa o'sha qator hech kimga ko'rinmaydi. Shu tufayli PostgreSQL'da DDL tranzaksiya ichiga o'rab, bekor qilish mumkin. Bu natija keshga yoki sessiyaga xos emas: boshqa sessiya tranzaksiya commit bo'lmaguncha qatorni baribir ko'rmasdi."
  - q: "TRUNCATE dan keyin `pg_class.relfilenode = oid` sharti yolg'on bo'ldi. Bu nima ma'noni anglatadi?"
    options:
      - "Eski jadval ob'ekti o'chib, yangisi yaratildi: boshqa jadvallardagi foreign key'lar uzildi"
      - "Katalog buzildi: sog'lom bazada relfilenode qiymati jadval OID'iga doim teng turishi shart"
      - "Jadvalning OID'i o'zgarmadi, disk fayli esa yangisiga almashtirildi: relfilenode fayl nomidir"
      - "relfilenode indekslarning fayli uchun yuritiladi, jadvalda u ma'nosiz tasodifiy raqamga aylanadi"
    answer: 2
    explain: "OID ob'ektning doimiy shaxsi: view, foreign key va katalogdagi boshqa havolalar shunga bog'langan. relfilenode esa diskdagi fayl nomi va TRUNCATE, VACUUM FULL, REINDEX kabi buyruqlar yangi fayl yaratib, uni o'zgartiradi. Shuning uchun OID o'zgarmaydi, bog'lanishlar buzilmaydi (5-darsda batafsil)."
  - q: "Vazifa: public sxemadagi birlamchi kaliti (PRIMARY KEY) yo'q jadvallarni topish. Qaysi so'rov to'g'ri va eng ishonchli?"
    options:
      - "`select relname from pg_class c where relnamespace = 'public'::regnamespace and relkind in ('r','p') and not relispartition and not relhasindex order by relname`"
      - "`select table_name from information_schema.tables t where table_schema = 'public' and table_type = 'VIEW' and not exists (select 1 from information_schema.table_constraints k where k.table_name = t.table_name and k.constraint_type = 'PRIMARY KEY')`"
      - "`select relname from pg_class c where relnamespace = 'public'::regnamespace and relkind in ('r','p') and not relispartition and reltuples = 0 order by relname`"
      - "`select relname from pg_class c where relnamespace = 'public'::regnamespace and relkind in ('r','p') and not relispartition and not exists (select 1 from pg_constraint k where k.conrelid = c.oid and k.contype = 'p')`"
    answer: 3
    explain: "Aynan birlamchi kalit pg_constraint da contype = 'p' qatori bilan turadi. relhasindex kech yangilanadi va boshqa indekslarni ham hisoblaydi, reltuples faqat baho (-1 ham bo'lishi mumkin), information_schema.tables view'larni ko'rsatadi. relkind 'p' partitsiyalangan jadvalni ushlaydi, relispartition esa bola partitsiyalarni chiqarib tashlaydi."
task:
  title: "Birlamchi kalitsiz jadvallar"
  prompt: |
    Boshlang'ich kod `public` sxemada bir nechta jadval va view yaratadi hamda `answer` view'sini beradi. Uning vazifasi: birlamchi kaliti (`PRIMARY KEY`) yo'q jadvallarning nomlari. Hozirgi variant noto'g'ri natija beradi.

    `answer` view'sini qayta yozing. U bitta `table_name` (text) ustuni bilan ismi bo'yicha tartiblangan quyidagilarni qaytarsin:

    - `public` sxemadagi oddiy (`r`) va partitsiyalangan (`p`) jadvallar;
    - birlamchi kaliti `pg_constraint` bo'yicha yo'qlari (boshqa indeksi borligi ahamiyatsiz);
    - partitsiyalangan jadvalning bola partitsiyalari ro'yxatga kirmasin;
    - view'lar kirmasin.

    Ro'yxat qo'lda yozilmasin: view katalogdan hisoblansin. Tekshiruv natijani va view ta'rifida `pg_class` borligini tekshiradi.
  lang: sql
  starter: |
    create table customers (id int primary key, name text);
    create table orders (id int primary key, customer_id int);
    create table audit_log (id int, action text);
    create index audit_log_action_idx on audit_log (action);
    create table tmp_import (line text);
    create table events (id int, ts date) partition by range (ts);
    create table events_2026 partition of events for values from ('2026-01-01') to ('2027-01-01');
    create view v_orders as select * from orders;

    create view answer as
    select c.relname::text as table_name
    from pg_class c
    where c.relnamespace = 'public'::regnamespace
      and c.relkind = 'r'
      and not c.relhasindex
    order by c.relname;

    select * from answer;
  solution: |
    create table customers (id int primary key, name text);
    create table orders (id int primary key, customer_id int);
    create table audit_log (id int, action text);
    create index audit_log_action_idx on audit_log (action);
    create table tmp_import (line text);
    create table events (id int, ts date) partition by range (ts);
    create table events_2026 partition of events for values from ('2026-01-01') to ('2027-01-01');
    create view v_orders as select * from orders;

    create view answer as
    select c.relname::text as table_name
    from pg_class c
    where c.relnamespace = 'public'::regnamespace
      and c.relkind in ('r', 'p')
      and not c.relispartition
      and not exists (
        select 1 from pg_constraint k
        where k.conrelid = c.oid and k.contype = 'p'
      )
    order by c.relname;

    select * from answer;
  solutionNotes: |
    - Birlamchi kalit `pg_constraint` da `contype = 'p'` bilan turadi; `conrelid` jadvalning OID'iga teng. Jadvalda boshqa indeks bo'lishi bu shartga ta'sir qilmaydi.
    - `relhasindex` bu vazifa uchun yaroqsiz: u har qanday indeksni sanaydi (starter'da `audit_log` yolg'on rad etiladi) va kech yangilanadi.
    - `relkind = 'r'` partitsiyalangan jadvalni (`p`) o'tkazib yuboradi. Partitsiyalar esa `relkind = 'r'` bo'lib turadi, lekin `relispartition = true`: ota jadval ularni ifodalaydi, ularni alohida ro'yxatga kiritish kerak emas.
    - View `relkind = 'v'` bilan alohida, `r` va `p` ro'yxatiga tushmaydi. Natija: `audit_log`, `events`, `tmp_import`.
    - `relnamespace = 'public'::regnamespace` nomni sxema OID'iga aylantiradi; qo'lda `oid` yozish shart emas.
  checklist:
    - "view `r` va `p` jadvallarni ko'rib chiqadi, view'larni emas"
    - "birlamchi kalit `pg_constraint` (`contype = 'p'`) orqali tekshiriladi, `relhasindex` ishlatilmaydi"
    - "bola partitsiyalar (`relispartition`) chiqarib tashlangan"
    - "natija: audit_log, events, tmp_import, ismi bo'yicha tartiblangan"
---

## Muammo

Migratsiya skriptiga "birlamchi kalitsiz jadvallar bo'lsa, ishni to'xtat" tekshiruvi kerak. Siz ORM'ning sxema fayliga qarab emas, serverning o'ziga so'rov berishni xohlaysiz. Boshqa vaziyat: katta jadvaldan ustun o'chirdingiz, `\d` ustunni ko'rsatmaydi, lekin disk hajmi kamaymadi. Yana biri: `DROP INDEX` dan keyin ham `relhasindex` rost, `reltuples = -1` ko'rinadi, holbuki jadvalda qatorlar bor. Bularning hammasi bitta joyda: PostgreSQL o'zi haqidagi ma'lumotni qayerda va qanday saqlaydi.

Javob: oddiy jadvallarda. `psql` ning `\d` buyrug'i ham yashirin so'rovlar to'plami (`psql --echo-hidden` ularni ko'rsatadi). Katalogni o'qiy olsangiz, ORM ham, pg_dump ham, monitoring ham nimani so'rayotganini tushunasiz. Bu dars katalogning tuzilishini, OID tushunchasini va eng ko'p ishlatiladigan jadvallarni ochadi. Disk fayllari alohida mavzu (5-dars), sahifa tuzilishi esa 8-darsda.

## Asosiy g'oya

### Katalog: jadvallarda saqlangan metama'lumot

System catalog hujjatga ko'ra tizim jadvallari to'plami: relatsion tizim o'z sxemasini saqlaydigan joy. Ular `pg_catalog` sxemasida va oddiy heap jadvallari kabi saqlanadi: sahifalar, tuple'lar, MVCC. Shuning uchun `CREATE TABLE` aslida katalogga qatorlar qo'shadi (`pg_class`, `pg_attribute`, `pg_type` va boshqalar), `DROP TABLE` ularni o'chiradi, DDL esa tranzaksiya ichida bekor qilinishi mumkin. `pg_catalog` qidiruv yo'lida (`search_path`) har doim bor, aniq yozilmasa ham eng avval qidiriladi, shuning uchun `pg_class` ni sxemasiz yozish mumkin.

Ko'pchilik katalog har baza uchun alohida: baza yaratilganda `template` bazadan nusxalanadi. Bir nechtasi butun klaster uchun umumiy (shared): masalan `pg_database` va `pg_authid` (rollar). Shu sababli ulangan bazada boshqa bazaning jadvallarini ko'rib bo'lmaydi, lekin rollar hamma bazada bir xil. Laboratoriyada `pg_class.relisshared` buni ko'rsatadi.

Eng muhim kataloglar:

| Katalog | Nimani saqlaydi |
|---|---|
| `pg_class` | har relation: jadval, indeks, sequence, view, materialized view, TOAST jadvali |
| `pg_attribute` | har relation'ning ustunlari (indekslar va sequence'lar ham) |
| `pg_type` | ma'lumot turlari: hajmi (`typlen`), tekislash (`typalign`), saqlash usuli (`typstorage`) |
| `pg_namespace` | sxemalar |
| `pg_index` | indeksning jadvalga va ustunlarga bog'lanishi, `indisprimary`, `indisunique` |
| `pg_constraint` | PRIMARY KEY (`p`), FOREIGN KEY (`f`), UNIQUE (`u`), CHECK (`c`) va NOT NULL (`n`) |
| `pg_attrdef` | ustun default ifodalari |
| `pg_depend` | ob'ektlar orasidagi bog'liqlik (DROP ... CASCADE shu orqali ishlaydi) |
| `pg_proc` | funksiyalar |
| `pg_rewrite` | qoidalar va view'lar (2-darsda) |

Standart SQL `information_schema` ham bor: u hujjatga ko'ra standartga muvofiq, ko'chma va barqaror view'lar to'plami, lekin PostgreSQL'ga xos imkoniyatlarni (partitsiyalar, qoidalar, indeks turlari) ko'rsatmaydi. To'liq va aniq ma'lumot uchun `pg_catalog` ga so'rov beriladi, ko'chmalik kerak bo'lsa `information_schema`. U ham qidiruv yo'lida yo'q: nomi bilan yoziladi.

### OID: ob'ektning shaxsi

Katalogning hamma qatori OID (object identifier) bilan aniqlanadi: `pg_class.oid`, `pg_type.oid`, `pg_namespace.oid` va hokazo. Jadvallar bir-biriga nom bilan emas, shu raqam bilan bog'lanadi: `pg_attribute.attrelid` jadvalning `pg_class.oid` ga teng, `relnamespace` sxemaning `pg_namespace.oid` iga. OID 4 baytli ishorasiz son. Hujjat uni yirik bazada va hatto yirik jadvalda ham yagonalikni kafolatlay olmaydi deydi; PostgreSQL 19 da shunga 64 bitli `oid8` turi qo'shildi (release notes: yangi `oid8` turi). Yangi OID'lar butun klaster uchun bitta generatordan beriladi. Manba kodida (`transam.h`) chegaralar belgilangan: initdb o'zi yaratgan ob'ektlar 16384 dan past OID oladi, oddiy ishlashda esa generator 16384 dan boshlanadi (`FirstNormalObjectId`). Generator aylanib o'tganda 0-16383 oralig'ini o'tkazib yuboradi. Shuning uchun sizning birinchi jadvalingiz 16384 va undan baland OID oladi.

OID ni o'qish va yozish uchun `reg...` alias turlari bor: `regclass`, `regtype`, `regnamespace`, `regproc`. `'orders'::regclass` nomni `search_path` bo'yicha topib, OID qaytaradi, teskari yo'nalishda `oid::regclass` nom chiqaradi. `where attrelid = 'orders'::regclass` o'qilishi oson va `join` talab qilmaydi.

### pg_class: relation'lar

`pg_class` jadval ham, indeks ham, sequence ham, view ham: hujjatda ular "relation" deyiladi va `relkind` harfi farqlaydi: `r` oddiy jadval, `i` indeks, `S` sequence, `t` TOAST jadvali, `v` view, `m` materialized view, `f` foreign table, `p` partitsiyalangan jadval, `I` partitsiyalangan indeks. Muhim ustunlar:

- `relname`, `relnamespace` (sxema OID'i), `relowner`;
- `relpersistence`: `p` doimiy, `u` unlogged, `t` vaqtinchalik;
- `relfilenode`: diskdagi fayl nomi (5-darsda), `reltablespace`;
- `relpages`, `reltuples`, `relallvisible`: faqat planner uchun baholar, VACUUM, ANALYZE va ba'zi DDL (masalan `CREATE INDEX`) ularni yangilaydi; hech qachon vacuum yoki analyze qilinmagan jadvalda `reltuples = -1` (53-darsda);
- `reltoastrelid`: jadvalning TOAST jadvali (11-darsda);
- `relnatts`: foydalanuvchi ustunlari soni (tizim ustunlari kirmaydi);
- `relhasindex`, `relhasrules`, `relhastriggers`, `relhassubclass`: kech yangilanadigan bayroqlar. Hujjatga ko'ra ular rost bo'lgan holatda to'g'ri deb kafolatlanadi, lekin shart yo'qolganda darhol yolg'onga qaytmaydi (`DROP INDEX` `relhasindex` ni tozalamaydi, uni `VACUUM` tozalaydi). Bu race condition'larni kamaytiradi va konkurentlikni yaxshilaydi;
- `relispartition`, `relrowsecurity`, `relreplident` va boshqa xususiyatlar.

### pg_attribute: ustunlar

Har ustun uchun bitta qator: `attrelid` (jadval OID'i), `attname`, `atttypid` (tur OID'i), `attnum` (tartib raqami: 1 dan boshlanadi), `attnotnull`, `atthasdef`. `attlen`, `attalign`, `attbyval` va `attstorage` `pg_type` dagi shu maydonlarning nusxasi: ular tuple'ni diskda qanday o'qish kerakligini aytadi (10-darsda). Tizim ustunlari (`ctid`, `xmin`, `cmin`, `xmax`, `cmax`, `tableoid`) ham shu yerda, manfiy `attnum` bilan: hujjat ularni ixtiyoriy manfiy raqam deydi.

Ikki mexanizm shu yerda ko'rinadi:

- `ALTER TABLE ... ADD COLUMN ... DEFAULT` volatile bo'lmagan default bilan jadvalni qayta yozmaydi: qiymat `attmissingval` da saqlanadi va `atthasmissing = true` bo'ladi, eski qatorlar ustun yo'q bo'lgani uchun shu qiymatni oladi.
- `DROP COLUMN` jadvalni qayta yozmaydi: qator `attisdropped = true` bilan qoladi, `atttypid` nolga, nomi esa `........pg.dropped.N........` ga aylanadi. Ustun fizik tuple'larda qoladi, parser uni ko'rmaydi. Shuning uchun `attnum` raqamlari barqaror va `relnatts` o'chirilgan ustunni ham sanaydi.

### Katalog keshi

Har backend katalog qatorlarini (relation, tur, operator va hokazo) o'z xotirasida keshlaydi (3-darsda `CacheMemoryContext`), shuning uchun har so'rov katalogga disk orqali murojaat qilmaydi. DDL commit bo'lganda server boshqa backend'larga invalidation xabarlari yuboradi va ular eskirgan keshni tozalaydi (`utils/cache/inval.c`). Shu mexanizm har so'rovda katalogni qayta o'qimasdan ham DDL ni hamma ko'rishini ta'minlaydi.

## Chuqurroq: katalogni o'qish usullari

Ba'zi tayyor funksiyalar ichki ko'rinishni matnga aylantiradi: `pg_get_viewdef(oid)`, `pg_get_indexdef(oid)`, `pg_get_constraintdef(oid)`, `pg_get_expr(...)`. Ular DDL ni qayta tiklash yoki tekshirish uchun ishlatiladi (pg_dump ham shularga tayanadi). Dependency uchun `pg_depend` va `pg_describe_object()`. Hamma tur nomlari uchun `pg_typeof(x)` va `x::regtype`.

Katalog bilan ishlashda bir nechta qoida:

- Kataloglarni qo'lda `UPDATE` / `DELETE` qilmang. Ular server mantig'iga (keshlar, bog'liqliklar, `pg_depend`) bog'langan; bitta qatorni o'zgartirish bazani yaroqsiz qilishi mumkin. Hamma o'zgarish DDL orqali.
- `reltuples` va `relpages` faqat baho. Aniq qator soni kerak bo'lsa `count(*)` ishlating (yoki 53-darsdagi statistikaga qarab baholang).
- Katalog jadvallari ham MVCC: ko'p DDL (masalan, ko'p vaqtinchalik jadvallar yaratish va o'chirish) `pg_class` va `pg_attribute` da dead tuple qoldiradi va ularni VACUUM tozalashi kerak (29-darsda).
- Nomlar yagona emas (turli sxemada bir xil nom bo'lishi mumkin), OID esa yagona. Qidiruvlarda `relnamespace` ni ham ko'rsating yoki `regclass` dan foydalaning.
- OID'ni ilovada barqaror identifikator sifatida saqlamang: u serverning ichki raqami, jadval qayta yaratilganda yoki boshqa bazaga ko'chirilganda o'zgaradi. Ilova uchun jadval nomi yoki o'z identifikatoringizdan foydalaning.

## Misol: katalogdan o'qiymiz

Birinchi blok `public` sxemadagi relation'larni ko'rsatadi: jadval, indeks, sequence va view hammasi `pg_class` da.

```pg run
create table customers (id int primary key, email text not null unique, name text);
create table orders (
  id serial primary key,
  customer_id int references customers (id),
  status text default 'new',
  total numeric(12, 2),
  note text
);
create view v_orders as select id, status from orders;
create index orders_status_idx on orders (status);

select relname, relkind, relpersistence, relhasindex, relnatts, reltuples
from pg_class
where relnamespace = 'public'::regnamespace
order by relname;
```

```text
 relname             | relkind | relpersistence | relhasindex | relnatts | reltuples
---------------------+---------+----------------+-------------+----------+-----------
 customers           | r       | p              | t           | 3        | -1
 customers_email_key | i       | p              | f           | 1        | 0
 customers_pkey      | i       | p              | f           | 1        | 0
 orders              | r       | p              | t           | 5        | -1
 orders_id_seq       | S       | p              | f           | 3        | 1
 orders_pkey         | i       | p              | f           | 1        | 0
 orders_status_idx   | i       | p              | f           | 1        | 0
 v_orders            | v       | p              | f           | 2        | -1
(8 rows)
```

Sakkizta qator: ikki jadval (`r`), to'rtta indeks (`i`: `customers_email_key`, `customers_pkey`, `orders_pkey`, `orders_status_idx`), bitta sequence (`S`) va bitta view (`v`). `serial` ustuni `orders_id_seq` sequence'ini yaratadi, `UNIQUE` va `PRIMARY KEY` esa indeks yaratadi. `relhasindex` faqat jadvallarda rost. Jadvallarda `reltuples = -1`: hali ANALYZE yoki VACUUM bo'lmagan va qator soni noma'lum. Indeks va view'larda `relnatts` ularning ustunlari soni.

Endi ustunlar. `orders` jadvalining `pg_attribute` qatorlari:

```pg run
create table orders (
  id serial primary key,
  customer_id int,
  status text default 'new',
  total numeric(12, 2),
  note text
);

select attnum, attname, atttypid::regtype as type, attlen, attalign, attstorage, attnotnull, atthasdef
from pg_attribute
where attrelid = 'orders'::regclass
order by attnum;
```

```text
 attnum | attname     | type    | attlen | attalign | attstorage | attnotnull | atthasdef
--------+-------------+---------+--------+----------+------------+------------+-----------
 -6     | tableoid    | oid     | 4      | i        | p          | t          | f
 -5     | cmax        | cid     | 4      | i        | p          | t          | f
 -4     | xmax        | xid     | 4      | i        | p          | t          | f
 -3     | cmin        | cid     | 4      | i        | p          | t          | f
 -2     | xmin        | xid     | 4      | i        | p          | t          | f
 -1     | ctid        | tid     | 6      | s        | p          | t          | f
 1      | id          | integer | 4      | i        | p          | t          | t
 2      | customer_id | integer | 4      | i        | p          | f          | f
 3      | status      | text    | -1     | i        | x          | f          | t
 4      | total       | numeric | -1     | i        | m          | f          | f
 5      | note        | text    | -1     | i        | x          | f          | f
(11 rows)
```

Birinchi oltita qator manfiy `attnum` li tizim ustunlari (`tableoid` -6 dan `ctid` -1 gacha), keyin 1 dan 5 gacha o'zingiz yozgan ustunlar. `id` uchun `attnotnull` rost (PRIMARY KEY) va `atthasdef` rost (`nextval(...)` default'i). `attlen` 4 va `attalign = i` int uchun, `-1` esa `text` va `numeric` kabi o'zgaruvchan uzunlikli turlar uchun (varlena), ularning `attstorage` i `x` (`text`) va `m` (`numeric`) bilan farqlanadi: bu TOAST siyosati (11-dars).

Uchinchi blok OID va `regclass` ni ko'rsatadi, hamda kataloglarning o'zi jadval ekanini va DDL tranzaksiyali ekanini.

```pg run
create table orders (id serial primary key, status text);

select 'orders'::regclass::oid >= 16384 as normal_oid_range,
       ('orders'::regclass::oid)::regclass as back_to_name;

select relname, relkind, relnamespace::regnamespace as schema, relisshared
from pg_class
where relname in ('pg_class', 'pg_attribute', 'pg_authid', 'pg_database')
order by relname;

begin;
create table temp_check (a int);
select count(*) as inside_transaction from pg_class where relname = 'temp_check';
rollback;
select count(*) as after_rollback from pg_class where relname = 'temp_check';
```

```text
 normal_oid_range | back_to_name
------------------+--------------
 t                | orders
(1 row)

 relname      | relkind | schema     | relisshared
--------------+---------+------------+-------------
 pg_attribute | r       | pg_catalog | f
 pg_authid    | r       | pg_catalog | t
 pg_class     | r       | pg_catalog | f
 pg_database  | r       | pg_catalog | t
(4 rows)

 inside_transaction
--------------------
 1
(1 row)

 after_rollback
----------------
 0
(1 row)
```

`orders` ning OID'i 16384 dan katta (`normal_oid_range`), `oid::regclass` esa uni qaytadan nomga aylantiradi. Kataloglarning o'zi `pg_class` da oddiy jadval (`r`) sifatida `pg_catalog` sxemasida; `pg_authid` va `pg_database` `relisshared = true`: ular butun klaster uchun umumiy. Tranzaksiya ichida `temp_check` `pg_class` da bor (1), rollbackdan keyin yo'q (0): DDL katalog qatori orqali ishlaydi va MVCC bo'yicha ko'rinadi.

To'rtinchi blok DDL ning katalogdagi izini ko'rsatadi.

```pg run
create table orders (id serial primary key, status text default 'new', total numeric, note text);

alter table orders add column currency text default 'UZS';
alter table orders drop column note;

select attnum, attname, atttypid::regtype as type, attisdropped, atthasmissing, attmissingval
from pg_attribute
where attrelid = 'orders'::regclass and attnum > 0
order by attnum;

select relnatts from pg_class where oid = 'orders'::regclass;

create table lone (a int);
create index lone_a_idx on lone (a);
select relhasindex as with_index from pg_class where oid = 'lone'::regclass;
drop index lone_a_idx;
select relhasindex as after_drop from pg_class where oid = 'lone'::regclass;
vacuum lone;
select relhasindex as after_vacuum from pg_class where oid = 'lone'::regclass;

select relfilenode = oid as same_before_truncate from pg_class where oid = 'orders'::regclass;
truncate orders;
select relfilenode = oid as same_after_truncate from pg_class where oid = 'orders'::regclass;
```

```text
 attnum | attname                      | type    | attisdropped | atthasmissing | attmissingval
--------+------------------------------+---------+--------------+---------------+---------------
 1      | id                           | integer | f            | f             | NULL
 2      | status                       | text    | f            | f             | NULL
 3      | total                        | numeric | f            | f             | NULL
 4      | ........pg.dropped.4........ | -       | t            | f             | NULL
 5      | currency                     | text    | f            | t             | {UZS}
(5 rows)

 relnatts
----------
 5
(1 row)

 with_index
------------
 t
(1 row)

 after_drop
------------
 t
(1 row)

 after_vacuum
--------------
 f
(1 row)

 same_before_truncate
----------------------
 t
(1 row)

 same_after_truncate
---------------------
 f
(1 row)
```

`currency` uchun `atthasmissing` rost va `attmissingval` `{UZS}`: default katalogda saqlanadi, jadval qayta yozilmagan. `note` o'chirilgan: `attnum` 4 hali bor, nomi `........pg.dropped.4........`, `attisdropped` rost, turi `-` (`atttypid` nol). `relnatts` 5: to'rt ustun va bitta o'chirilgan joy. `relhasindex` indeks yaratilganda `t`, `DROP INDEX` dan keyin ham `t`, `VACUUM` dan keyin `f`: bayroq kech yangilanadi. Oxirida `relfilenode = oid` yangi jadvalda rost, `TRUNCATE` dan keyin yolg'on: fayl almashtirildi, OID esa o'zgarishsiz qoldi.

Foydali amaliy so'rov: jadvalning cheklovlari va indekslarini matn ko'rinishida olish.

```pg run
create table customers (id int primary key, email text not null unique);
create table orders (
  id serial primary key,
  customer_id int references customers (id),
  total numeric check (total >= 0)
);
create index orders_customer_idx on orders (customer_id);

select conname, contype, pg_get_constraintdef(oid) as definition
from pg_constraint
where conrelid = 'orders'::regclass
order by conname;

select indexrelid::regclass as index_name, indisprimary, pg_get_indexdef(indexrelid) as definition
from pg_index
where indrelid = 'orders'::regclass
order by indexrelid::regclass::text;
```

```text
 conname                 | contype | definition
-------------------------+---------+----------------------------------------------------
 orders_customer_id_fkey | f       | FOREIGN KEY (customer_id) REFERENCES customers(id)
 orders_id_not_null      | n       | NOT NULL id
 orders_pkey             | p       | PRIMARY KEY (id)
 orders_total_check      | c       | CHECK ((total >= (0)::numeric))
(4 rows)

 index_name          | indisprimary | definition
---------------------+--------------+-----------------------------------------------------------------------------
 orders_customer_idx | f            | CREATE INDEX orders_customer_idx ON public.orders USING btree (customer_id)
 orders_pkey         | t            | CREATE UNIQUE INDEX orders_pkey ON public.orders USING btree (id)
(2 rows)
```

`pg_constraint` da cheklovning turi (`p`, `f`, `c`, `n`) va `pg_get_constraintdef` matni, `pg_index` da indekslar va `pg_get_indexdef` orqali to'liq `CREATE INDEX` ta'rifi. Shu so'rovlar pg_dump va ORM introspection'ning asosidir.

### Mashq: birlamchi kalitsiz jadvallar

Starter `answer` view'sini beradi, lekin u `relhasindex` ga tayanadi va partitsiyalangan jadvalni ko'rmaydi. Uni `pg_constraint` bo'yicha to'g'rilang, bola partitsiyani va view'larni chiqarib tashlang.

```pg run
create table customers (id int primary key, name text);
create table orders (id int primary key, customer_id int);
create table audit_log (id int, action text);
create index audit_log_action_idx on audit_log (action);
create table tmp_import (line text);
create table events (id int, ts date) partition by range (ts);
create table events_2026 partition of events for values from ('2026-01-01') to ('2027-01-01');
create view v_orders as select * from orders;

create view answer as
select c.relname::text as table_name
from pg_class c
where c.relnamespace = 'public'::regnamespace
  and c.relkind = 'r'
  and not c.relhasindex
order by c.relname;

select * from answer;
```

```pg test
select 'answer view bor' as test,
       exists (select 1 from pg_views where schemaname = 'public' and viewname = 'answer') as ok;
select 'natija: audit_log, events, tmp_import' as test,
       (select array_agg(table_name::text order by table_name) from answer) = array['audit_log', 'events', 'tmp_import'] as ok;
select 'bola partitsiya chiqarilgan' as test,
       not exists (select 1 from answer where table_name = 'events_2026') as ok;
select 'view ro''yxatga kirmagan' as test,
       not exists (select 1 from answer where table_name = 'v_orders') as ok;
select 'view katalogdan hisoblanadi (pg_class)' as test,
       pg_get_viewdef('answer'::regclass) ilike '%pg_class%' as ok;
select 'relhasindex ishlatilmagan' as test,
       pg_get_viewdef('answer'::regclass) not ilike '%relhasindex%' as ok;
```

## Qachon qo'llamaslik kerak

- Ilova kodida har so'rovda katalogga murojaat qilmang. Katalog so'rovlari tez, lekin ular tizim jadvallari va ularni muntazam `pg_class` bo'yicha skanerlash keraksiz ish. Sxema ma'lumoti kerak bo'lsa, ishga tushishda bir marta o'qing yoki migratsiya vositasidan foydalaning.
- Katalog qiymatlariga "to'liq haqiqat" sifatida tayanmang: `reltuples`, `relpages`, `relallvisible` baho; `relhasindex`, `relhastriggers`, `relhasrules`, `relhassubclass` kech yangilanadi. Aniq xulosa uchun `pg_index`, `pg_trigger`, `pg_rewrite` yoki `pg_inherits` ni ko'ring.
- Ko'chma kod kerak bo'lsa, `information_schema` ni afzal ko'ring, lekin u PostgreSQL'ga xos imkoniyatlarni ko'rsatmasligini bilib qo'ying. Aksincha, `pg_catalog` PostgreSQL'ning ichki tuzilishiga bog'liq va versiyalar orasida o'zgaradi (masalan, hujjatga ko'ra `attnotnull` "yaroqsiz bo'lishi mumkin" NOT NULL cheklovini ham ifodalaydi, cheklovlar esa `pg_constraint` da `contype = 'n'` bilan turadi): katalog so'rovlarini yangi versiyada qayta tekshiring.
- Katalog jadvallariga `INSERT`, `UPDATE`, `DELETE` yozmang. Ular `pg_depend`, keshlar va fayl tizimi bilan bog'liq; qo'lda tahrirlash bazani ochib bo'lmaydigan holatga keltirishi mumkin.
- `DROP COLUMN` ni joyni bo'shatish usuli deb o'ylamang. Disk hajmi jadval qayta yozilganda (`VACUUM FULL`, `CLUSTER`, jadvalni qayta yaratish) o'zgaradi (33-darsda).

## Production'da

- Muntazam tekshiruvlar katalog so'rovlari bilan yoziladi: PRIMARY KEY yo'q jadvallar (`pg_constraint`), foreign key'siz indekslar, `relreplident` mosligi (mantiqiy replikatsiya, 86-dars), `relpersistence = 'u'` bo'lgan unlogged jadvallar (80-dars).
- Tez o'sayotgan katalogni kuzating: ko'p vaqtinchalik jadval yaratib o'chiradigan tizimda `pg_class` va `pg_attribute` katta bo'lib, bloat bo'lishi mumkin; `pg_total_relation_size('pg_catalog.pg_attribute')` ni ko'rib turing (33-dars).
- `relhasindex` yoki `reltuples` kabi qiymatlarga qarab avtomatlashtirilgan qaror qabul qilmang; `ANALYZE` yoki `VACUUM` ularni yangilaydi.
- DDL deployment'ida `pg_depend` va `pg_get_viewdef` orqali bog'liq ob'ektlarni oldindan toping (nom o'zgarsa view ishlayveradi, lekin `DROP TABLE` unga bog'liq view tufayli yiqiladi).
- Qiziq ob'ektni tez topish uchun `psql` da `\d+` ni, ostidagi so'rovni ko'rish uchun `psql -E` ni ishlating: bu eng yaxshi katalog darsligi.

## Xulosa

- System catalog oddiy MVCC jadvallari: `pg_class` (relation'lar), `pg_attribute` (ustunlar), `pg_type`, `pg_constraint`, `pg_index` va boshqalar; DDL shularga qator qo'shadi va o'chiradi, shuning uchun u tranzaksiyali.
- Ob'ektlar OID (4 baytli raqam) bilan bog'lanadi, nomlar bilan emas; `regclass` kabi alias turlari nomni OID ga va aksincha aylantiradi.
- `pg_attribute` da manfiy `attnum` tizim ustunlariga, `attisdropped` o'chirilgan ustunga tegishli; `ADD COLUMN DEFAULT` jadvalni qayta yozmaydi (`attmissingval`).
- `reltuples` va `relpages` baho, `relhasindex` kabi bayroqlar kech yangilanadi: ularga aniq javob sifatida tayanmang.
- Ma'lumot `pg_catalog` dan olinadi, ko'chma ma'lumot kerak bo'lsa `information_schema` dan; kataloglarni qo'lda o'zgartirmang.
- Keyingi dars: diskdagi tuzilish: `PGDATA`, `relfilenode`, fork'lar va segmentlar.
