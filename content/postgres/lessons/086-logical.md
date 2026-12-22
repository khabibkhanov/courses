---
n: 86
slug: logical
title: "Logical decoding va logical replication"
summary: "Logical replication WAL'ni qator o'zgarishlariga (INSERT, UPDATE, DELETE) aylantirib, jadval darajasida yuboradi. Logical decoding, output plugin (pgoutput, test_decoding), publication (row filter, column list, publish_via_partition_root), subscription, replica identity, boshlang'ich sinxronlash, parallel apply, konfliktlar va ALTER SUBSCRIPTION SKIP, PostgreSQL 19'dagi yangiliklar. Laboratoriyada publication'larni va replica identity xatosini ko'ramiz."
duration: 60
sources:
  - id: pg-logical-decoding
    note: "'Logical Decoding' bobi: decoding tushunchasi, replication slot, output plugin'lar, test_decoding misoli (BEGIN/table/COMMIT formati), tranzaksiya commit tartibida o'qilishi"
  - id: pg-logical
    note: "'Logical Replication' bobi: publication va subscription, replica identity, row filter va column list, restrictions (DDL, sequence, large object), konfliktlar va SKIP, initial sync, security, failover bo'limiga havola"
  - id: rogov
    note: "Kitobdagi replikatsiya turlari taqqoslashi fon sifatida; logical replication tafsilotlari PostgreSQL 19 hujjati bilan tekshirilgan"
quiz:
  - q: "Publisher'dagi jadvalda primary key yo'q, replica identity default. Jadval publication'ga kiritilgan (publish = insert, update, delete). Nima sodir bo'ladi?"
    options:
      - "INSERT va UPDATE o'tadi, DELETE esa publisher'da xato beradi"
      - "Hamma o'zgarishlar subscriber'ga to'liq qator bilan avtomatik yuboriladi"
      - "INSERT ishlaydi, UPDATE va DELETE esa publisher'da xato beradi"
      - "Subscriber qatorni o'zi topadi, replica identity shart emas"
    answer: 2
    explain: "Yangilanadigan qatorni subscriber'da topish uchun kalit kerak. PK ham, REPLICA IDENTITY ham yo'q bo'lsa publisher UPDATE va DELETE'ni rad etadi. Yechim: PK qo'shish, REPLICA IDENTITY USING INDEX yoki oxirgi chora sifatida REPLICA IDENTITY FULL (butun qator kalit bo'ladi, subscriber'da sekin)."
  - q: "Logical replication orqali nima avtomatik ko'chadi?"
    options:
      - "INSERT, UPDATE, DELETE va TRUNCATE; DDL ko'chmaydi"
      - "Hammasi: jadval va indeks ta'riflari, rollar hamda DDL"
      - "INSERT'lar; UPDATE va DELETE subscriber'ga yetib bormaydi"
      - "Fizik bloklar: subscriber publisher'ning aniq nusxasi bo'ladi"
    answer: 0
    explain: "Logical replication qator o'zgarishlarini yuboradi. DDL (CREATE/ALTER TABLE) ko'chmaydi: sxemani subscriber'da qo'lda yaratish va bir xil saqlash kerak. Large object'lar ham ko'chmaydi; sequence'lar PostgreSQL 19'dan alohida ko'chiriladi. Fizik bloklar nusxasi - bu streaming replikatsiya (82-dars)."
  - q: "Subscriber'dagi apply worker insert_exists konflikti bilan to'xtadi. Hujjat bo'yicha to'g'ri harakat qaysi?"
    options:
      - "Subscription'ni albatta o'chirib, initial sync bilan qayta yaratish"
      - "Qatorni tuzatish yoki finish LSN bilan tranzaksiyani SKIP qilish"
      - "Publisher'da `wal_level`'ni o'zgartirib, serverni restart qilish"
      - "Kutib turish: PostgreSQL konfliktni o'zi avtomatik hal qiladi"
    answer: 1
    explain: "Xato bilan tugagan konflikt replikatsiyani to'xtatadi va qo'lda hal qilinadi: subscriber'da ma'lumot yoki ruxsatni o'zgartirish yoki tranzaksiyani SKIP qilish. SKIP butun tranzaksiyani o'tkazadi, jumladan konfliktga aloqasiz o'zgarishlarni ham, shuning uchun subscriber nomuvofiq bo'lib qolishi mumkin."
  - q: "Nima uchun logical replication katta versiya yangilash va migratsiya uchun mos, fizik streaming esa emas?"
    options:
      - "Logical replication tezroq, chunki u qatorlar o'rniga tayyor sahifalarni yuboradi"
      - "Logical replication WAL'siz ishlaydi, shuning uchun versiya farqi sezilmaydi"
      - "Logical subscriber faqat o'qiydi, shuning uchun uni yangilash ancha xavfsizroq"
      - "Subscriber alohida, yozuvga ochiq server: versiyasi boshqa bo'la oladi"
    answer: 3
    explain: "Fizik replikatsiya baytma-bayt nusxa: bir xil major versiya va arxitektura kerak, standby faqat o'qiydi. Logical subscriber mustaqil yozuvga ochiq server, shuning uchun versiyalar o'rtasida migratsiya, tanlab ko'chirish va qo'shimcha indekslar mumkin. Narxi: DDL, sequence'lar va konfliktlarni qo'lda boshqarish."
  - q: "Publication'da jadval uchun `WHERE (status = 'paid')` row filter va (id, customer, amount) column list berilgan. pg_publication_tables nima ko'rsatadi?"
    options:
      - "Faqat jadval nomi: filter va ustunlar ro'yxati subscription'da saqlanadi"
      - "tablename, ko'chadigan ustunlar (attnames) va rowfilter ifodasi"
      - "rowfilter faqat DELETE uchun, attnames esa bo'sh bo'ladi"
      - "Xato: publication row filter va column list'ni qabul qilmaydi"
    answer: 1
    explain: "pg_publication_tables'da attnames ko'chadigan ustunlarni va rowfilter filter ifodasini ko'rsatadi. Filter publisher tomonida baholanadi. UPDATE/DELETE filter'ida faqat replica identity ustunlari ishlatilishi mumkin, chunki eski qiymatni topish kerak."
  - q: "Partitioned jadval publication'ga kiritilgan, publish_via_partition_root o'chiq. Subscriber'ga o'zgarishlar qaysi jadval nomi bilan boradi?"
    options:
      - "Har bir o'zgarish o'z leaf partition'i nomi bilan boradi"
      - "Har bir o'zgarish ildiz (parent) jadval nomi bilan yuboriladi"
      - "Yuborilmaydi: partitioned jadvallar logical replikatsiya qilinmaydi"
      - "Barcha o'zgarishlar default partition nomi bilan yuboriladi"
    answer: 0
    explain: "Default holatda o'zgarish leaf partition nomi bilan yuboriladi, subscriber'da bir xil partition tuzilmasi bo'lishi kerak. publish_via_partition_root = true bo'lsa o'zgarishlar ildiz (parent) jadval nomi bilan yuboriladi va subscriber'da partition tuzilmasi boshqacha bo'lishi mumkin (88-dars)."
task:
  title: "Replica identity tekshiruvi"
  prompt: |
    Starter besh jadval yaratadi (har birining replica identity'si turlicha) va `replica_check` view'ini beradi, lekin view noto'g'ri: `REPLICA IDENTITY NOTHING` bo'lmasa hamma jadvalni xavfsiz deb hisoblaydi. View'ni `pg_class` va `pg_index` katalogi asosida to'g'rilang. Faqat `public` sxemadagi oddiy jadvallar (`relkind = 'r'`). Ustunlar:

    - `table_name` (text);
    - `replident`: `relreplident` belgisining matni: `d` uchun `default`, `f` uchun `full`, `i` uchun `index`, `n` uchun `nothing`;
    - `update_safe` (boolean): jadvalda UPDATE va DELETE'ni publication orqali ko'chirish mumkinmi. `full` va `index` xavfsiz; `default` faqat primary key bo'lsa xavfsiz; `nothing` xavfsiz emas.
  lang: sql
  starter: |
    create table orders (id int primary key, status text);
    create table events (id int, payload text);
    create table ledger (id int, amount numeric);
    alter table ledger replica identity full;
    create table tokens (token text not null, owner text);
    create unique index tokens_uidx on tokens (token);
    alter table tokens replica identity using index tokens_uidx;
    create table notes (id int, body text);
    alter table notes replica identity nothing;

    create view replica_check as
    select c.relname::text as table_name,
           case c.relreplident
             when 'd' then 'default'
             when 'f' then 'full'
             when 'i' then 'index'
             when 'n' then 'nothing'
           end as replident,
           c.relreplident <> 'n' as update_safe
    from pg_class c
    where c.relnamespace = 'public'::regnamespace
      and c.relkind = 'r';

    select * from replica_check order by table_name;
  solution: |
    create table orders (id int primary key, status text);
    create table events (id int, payload text);
    create table ledger (id int, amount numeric);
    alter table ledger replica identity full;
    create table tokens (token text not null, owner text);
    create unique index tokens_uidx on tokens (token);
    alter table tokens replica identity using index tokens_uidx;
    create table notes (id int, body text);
    alter table notes replica identity nothing;

    create view replica_check as
    select c.relname::text as table_name,
           case c.relreplident
             when 'd' then 'default'
             when 'f' then 'full'
             when 'i' then 'index'
             when 'n' then 'nothing'
           end as replident,
           (c.relreplident in ('f', 'i')
            or (c.relreplident = 'd'
                and exists (select 1 from pg_index i
                            where i.indrelid = c.oid and i.indisprimary))) as update_safe
    from pg_class c
    where c.relnamespace = 'public'::regnamespace
      and c.relkind = 'r';

    select * from replica_check order by table_name;
  solutionNotes: |
    - `relreplident` belgisi: `d` default (primary key bo'lsa PK ustunlari kalit), `f` butun qator, `i` tanlangan unique indeks, `n` hech narsa. Default faqat PK bo'lganda ishlaydi: `events` jadvalida PK yo'q, shuning uchun uni publication'ga qo'shib UPDATE qilish publisher'da xato beradi.
    - PK borligi `pg_index.indisprimary` orqali tekshiriladi; `exists` bilan har jadvalga bitta qidiruv qilinadi.
    - `full` va `index` PK'ga bog'liq emas: `ledger` va `tokens` PK'siz ham xavfsiz. `full` ko'chirish uchun ishlaydi, lekin subscriber'da qatorni topish sekin bo'lishi mumkin.
    - Bu tekshiruvni publication'ga jadval qo'shishdan oldin ishga tushirish foydali: xato UPDATE paytida emas, deploy paytida topiladi.
  checklist:
    - "view faqat public sxemadagi oddiy jadvallarni beradi"
    - "replident matni relreplident belgisidan olinadi"
    - "default faqat primary key bo'lsa xavfsiz"
    - "full va index PK'siz ham xavfsiz"
    - "nothing xavfsiz emas"
---

## Muammo

Fizik streaming replikatsiya (82-dars) butun klasterning baytma-bayt nusxasini beradi. Bu ishonchli, lekin qo'pol: standby faqat o'qiydi, major versiya bir xil bo'lishi kerak, va siz bitta jadvalni yoki jadvalning bir qismini ko'chira olmaysiz. Amalda boshqa talablar chiqadi. PostgreSQL 15 dan 19'ga o'tishni to'xtash vaqtisiz qilish kerak. Buyurtmalar jadvalini hisobot serveriga ko'chirish kerak, lekin to'lov ma'lumotlari ustunisiz. Bir nechta xizmat bazasidagi o'zgarishlarni Kafka'ga yoki qidiruv indeksiga oqizish kerak.

Bu masalalar uchun WAL'ning o'zi yetmaydi: WAL sahifalarga qilingan o'zgarishlarni yozadi, "qaysi jadvalning qaysi qatori o'zgardi" ma'lumotini emas. Yechim WAL'ni mantiqiy o'zgarishlarga qayta o'girish: logical decoding. Uning ustiga qurilgan tayyor oqim logical replication deyiladi.

## Asosiy g'oya

Logical decoding (WAL tuzilmasi 74-darsda batafsil) WAL yozuvlarini tranzaksiya commit tartibida o'qiydi va ularni "jadval X'ga qator qo'shildi, Y qatori yangilandi" ko'rinishiga keltiradi. Buni **output plugin** bajaradi: u o'zgarishlarni kerakli formatda chiqaradi. Decoding **logical replication slot** orqali ishlaydi: slot WAL'ni va (katalog jadvallari uchun) VACUUM'ni ushlab turadi (83-dars).

PostgreSQL ikki plugin bilan keladi: `pgoutput` logical replication'ning ichki ikkilik protokoli, `test_decoding` esa o'qish uchun qulay matnli demo plugin. Hujjatdagi `test_decoding` chiqishi shunday ko'rinadi:

```text
BEGIN 10298
table public.data: INSERT: id[integer]:1 data[text]:'1'
table public.data: INSERT: id[integer]:2 data[text]:'2'
COMMIT 10298
```

Bu hujjatdagi format; laboratoriyamizda `test_decoding` mavjud emas va decoding chiqishini o'qish ham ishlamaydi, shuning uchun uni qo'lda ko'rsatmaymiz.

Logical replication shu mexanizm ustiga ikki obyekt qo'yadi:

- **Publication** publisher serverda yaratiladi va nimani ko'chirishni belgilaydi: jadvallar ro'yxati, ustunlar, qator filtri, qaysi amallar.
- **Subscription** subscriber serverda yaratiladi: publisher'ga ulanadi, slot ochadi va kelgan o'zgarishlarni **apply worker** jarayoni bilan qo'llaydi.

```mermaid
flowchart LR
    W["Publisher: WAL"] --> D["walsender + pgoutput: decoding"]
    D --> S["logical slot"]
    S --> A["Subscriber: apply worker"]
    A --> T["Subscriber'dagi jadvallar"]
    P["publication: nimani ko'chirish"] -.-> D
    U["subscription: kimdan olish"] -.-> A
```

Replikatsiya aloqasi 82-darsdagi walsender orqali o'tadi, lekin bu yerda u WAL baytlarini emas, decoding qilingan o'zgarishlarni yuboradi. Shuning uchun `max_wal_senders` va `max_replication_slots` limitlari fizik standby'lar va logical subscription'lar o'rtasida umumiy. Publisher'dagi har bir subscription kamida bitta slot va bitta walsender oladi, boshlang'ich nusxa paytida esa jadval sinxronlash uchun vaqtincha qo'shimcha slot'lar ochiladi.

Muhim farq: subscriber oddiy yozuvga ochiq server. Unda boshqa indekslar, qo'shimcha jadvallar, hatto boshqa major versiya bo'lishi mumkin. Shu sababli logical replication yangilash va migratsiyada ishlatiladi. Narxi ham shu erkinlikda: DDL, sequence'lar va konfliktlarni siz boshqarasiz.

## Chuqurroq: publication, replica identity, konfliktlar

### Publication nimani ko'chiradi

Publication jadvalga yoki `FOR ALL TABLES` ga bog'lanadi. PostgreSQL 19'da hujjatlangan `FOR ALL TABLES EXCEPT (TABLE ...)` shakli istisnolarni bildiradi. `publish` parametri qaysi amallar ko'chishini tanlaydi (`insert`, `update`, `delete`, `truncate`), default hammasi. Ikkita filtr bor:

- **Column list** jadvalning bir qism ustunlarini ko'chiradi (masalan, maxfiy ustunsiz).
- **Row filter** (`WHERE`) faqat shartga mos qatorlarni ko'chiradi. Filter publisher tomonida baholanadi. `UPDATE` va `DELETE` uchun filtr faqat replica identity ustunlariga tayanishi mumkin, chunki o'chirilgan qatorning eski qiymati kerak.

Partitioned jadvallarda ikki rejim bor. Default holatda o'zgarishlar leaf partition nomi bilan yuboriladi. `publish_via_partition_root = true` bo'lsa parent jadval nomi bilan yuboriladi va subscriber'da partition tuzilmasi boshqacha bo'lishi mumkin. Partition tushunchasi 88-darsda.

### Replica identity

UPDATE yoki DELETE kelganda subscriber qaysi qatorni o'zgartirishni bilishi kerak. Buning uchun publisher eski qatorning **kalitini** yuboradi. Kalit tanlovi jadvalning `REPLICA IDENTITY` sozlamasi:

- `DEFAULT`: primary key ustunlari.
- `USING INDEX`: tanlangan unique indeks (ustunlar `NOT NULL` bo'lishi kerak).
- `FULL`: butun eski qator kalit bo'ladi. Ishlaydi, lekin subscriber'da qatorni topish sekin bo'lishi mumkin, chunki unda mos indeks bo'lmasligi ehtimoli bor.
- `NOTHING`: kalit yuborilmaydi.

Kalit yo'q bo'lsa publisher o'zgartiruvchi so'rovni rad etadi. INSERT esa har qanday holatda ishlaydi. Bu xatoni darsdagi laboratoriyada ko'ramiz.

### Subscription: boshlang'ich sinxronlash va apply

Subscription yaratilganda (default) mavjud ma'lumot ko'chiriladi: har jadval uchun **table sync worker** ishga tushadi, vaqtinchalik slot ochadi va jadvalni nusxalaydi, so'ng asosiy oqimga qo'shiladi. Keyin apply worker o'zgarishlarni commit tartibida qo'llaydi. Parametrlar orasida:

- `copy_data`: boshlang'ich nusxani o'chirish mumkin (ma'lumot allaqachon bor bo'lsa).
- `streaming`: hujjatda default `parallel`: katta tranzaksiya commit'ni kutmay, bo'sh parallel apply worker orqali qo'llanadi; bo'sh worker bo'lmasa vaqtinchalik faylga yoziladi.
- `two_phase`: tayyorlangan tranzaksiyalarni oldindan ko'chirish.
- `origin`: boshqa origin'dan kelgan o'zgarishlarni qayta yubormaslik (ikki tomonlama sxemada sikl oldini olish).
- `disable_on_error`: xatoda subscription'ni o'zi o'chiradi.
- `failover`: slotni standby'ga sinxronlash (83-dars, 87-dars).

Subscriber apply paytida `session_replication_role = replica` bilan ishlaydi, shuning uchun oddiy trigger'lar va FK tekshiruvlari ishga tushmaydi.

### Konfliktlar

Subscriber mustaqil bo'lgani uchun kelgan o'zgarish uning ma'lumoti bilan to'qnashishi mumkin. Hujjat turlarni nomlaydi: `insert_exists`, `update_exists`, `update_missing`, `delete_missing`, `update_origin_differs`, `delete_origin_differs`, `update_deleted`, `multiple_unique_conflicts`. Ularning sonini `pg_stat_subscription_stats` view'idagi `confl_*` ustunlari hisoblaydi.

Xato bilan tugaydigan konflikt (masalan, `insert_exists`: unique indeksda shu kalit allaqachon bor) replikatsiyani to'xtatadi va qo'lda hal qilinadi. Subscriber logida tranzaksiyaning finish LSN'i va replication origin nomi bo'ladi. Ikki yo'l bor: subscriber'dagi ma'lumotni tuzatish yoki `ALTER SUBSCRIPTION ... SKIP (lsn = ...)` bilan tranzaksiyani o'tkazish. SKIP butun tranzaksiyani o'tkazadi, konfliktga aloqasiz o'zgarishlarni ham, shuning uchun subscriber nomuvofiq bo'lib qolishi mumkin.

### Decoding'ni qo'lda ishlatish

Decoding'ni subscription'siz ham SQL funksiyalari bilan ishlatish mumkin. Bu o'zgarishlar oqimini CDC (change data capture) uchun tashqi dasturga berishning eng sodda yo'li. Quyidagi blok hujjatdagi funksiyalarni ko'rsatadi; ko'p serverli oqim bo'lgani uchun u laboratoriyada ishga tushmaydi.

```sql
select * from pg_create_logical_replication_slot('cdc_demo', 'test_decoding');

-- ... boshqa sessiyada jadvalga yozuvlar qilinadi ...

select lsn, xid, data from pg_logical_slot_peek_changes('cdc_demo', null, null);  -- o'qiydi, saqlaydi
select lsn, xid, data from pg_logical_slot_get_changes('cdc_demo', null, null);   -- o'qiydi va iste'mol qiladi

select pg_drop_replication_slot('cdc_demo');
```

`peek` o'zgarishlarni o'qiydi, lekin slot pozitsiyasini siljitmaydi; `get` esa o'qiydi va iste'mol qiladi, ikkinchi chaqiruvda ular qaytmaydi. Iste'mol qilinmagan slot WAL'ni ushlab turadi, shuning uchun sinov slot'ini unutib qoldirmang. Bundan tashqari, decoding faqat commit bo'lgan tranzaksiyalarni, commit tartibida beradi: bekor qilingan tranzaksiya oqimga chiqmaydi.

### Odatdagi sozlash ketma-ketligi

Hujjatdagi tartib quyidagicha. Publisher'da publication yaratiladi, subscriber'da esa avval jadval sxemasi qo'lda yaratilib, keyin subscription ochiladi. Ulanish satri va nomlar shartli.

```sql
-- publisher
create publication pub_orders for table orders;

-- subscriber (jadval orders allaqachon yaratilgan)
create subscription sub_orders
  connection 'host=publisher dbname=shop user=replicator'
  publication pub_orders;

-- keyinroq jadval qo'shilganda
alter publication pub_orders add table payments;
alter subscription sub_orders refresh publication;
```

Subscription yaratilganda publisher'da `sub_orders` nomli logical slot ochiladi; `DROP SUBSCRIPTION` uni ham o'chiradi. `DROP SUBSCRIPTION` publisher'ga ulanib slot'ni o'chirishga urinadi. Ulanib bo'lmasa yoki slot allaqachon yo'q bo'lsa buyruq xato beradi; bunda avval `ALTER SUBSCRIPTION ... SET (slot_name = NONE)` bilan subscription slot'dan ajratiladi, keyin o'chiriladi va publisher'dagi slot'ni qo'lda o'chirish kerak bo'ladi. Aks holda yetim slot WAL'ni to'plashda davom etadi. Publication'ga jadval qo'shilgach subscriber'da `REFRESH PUBLICATION` chaqirilmaguncha yangi jadval ko'chmaydi.

### Cheklovlar

Hujjatdagi asosiy cheklovlar: DDL ko'chmaydi (sxemani ikkala tomonda bir xil saqlash kerak), large object'lar ko'chmaydi, faqat jadvallar ko'chadi (partitioned jadvallar ham, view'lar emas). Sequence'lar PostgreSQL 19'da `FOR ALL SEQUENCES` va `ALTER SUBSCRIPTION ... REFRESH SEQUENCES` bilan sinxronlanadi (har o'zgarish oqim bilan emas, joriy qiymat sinxronlanadi), avvalgi versiyalarda bu imkon yo'q edi. `TRUNCATE` ko'chadi, lekin foreign key bog'langan jadvallar bilan ehtiyot kerak. Publisher'da `wal_level` kamida `replica`, logical slot ochilganda esa PostgreSQL 19 decoding'ni dinamik yoqadi (`effective_wal_level`, 83-dars).

## Misol: publication'lar va replica identity

Laboratoriya bitta server, shuning uchun subscription yarata olmaymiz: PGlite replikatsiya uchun kerakli `libpqwalreceiver` kutubxonasini yuklay olmaydi. Lekin publisher tomoni to'liq ishlaydi: publication'lar katalogga yoziladi va replica identity qoidasi publisher'ning o'zida tekshiriladi. Avval ikkita publication: biri ustun ro'yxati va qator filtri bilan.

```pg run
create table orders (id int primary key, customer text, amount numeric, status text, secret text);
create table events (id int, payload text);

create publication pub_orders for table orders (id, customer, amount) where (status = 'paid');
create publication pub_events for table events;

select pubname, puballtables, pubinsert, pubupdate, pubdelete, pubtruncate, pubviaroot
from pg_publication order by pubname;

select pubname, tablename, attnames, rowfilter
from pg_publication_tables order by pubname;
```

```text
 pubname    | puballtables | pubinsert | pubupdate | pubdelete | pubtruncate | pubviaroot
------------+--------------+-----------+-----------+-----------+-------------+------------
 pub_events | f            | t         | t         | t         | t           | f
 pub_orders | f            | t         | t         | t         | t           | f
(2 rows)

 pubname    | tablename | attnames             | rowfilter
------------+-----------+----------------------+-------------------------
 pub_events | events    | {id,payload}         | NULL
 pub_orders | orders    | {id,customer,amount} | (status = 'paid'::text)
(2 rows)
```

`pub_orders` faqat `id`, `customer`, `amount` ustunlarini va `status = 'paid'` qatorlarni ko'chiradi: `secret` va to'lanmagan buyurtmalar hech qachon publisher'dan chiqmaydi. Ikkala publication ham hamma to'rt amalni ko'chiradi (`pubviaroot = f`: partition ildizi yoqilmagan). Endi `events` jadvalida PK yo'q. Uni publication'ga qo'shib UPDATE qilamiz.

```pg run
create table events (id int, payload text);
create publication pub_events for table events;
insert into events values (1, 'a');
update events set payload = 'b' where id = 1;
```

```text
ERROR: cannot update table "events" because it does not have a replica identity and publishes updates
HINT: To enable updating the table, set REPLICA IDENTITY using ALTER TABLE.
```

INSERT o'tdi, UPDATE esa publisher'ning o'zida to'xtadi: PK ham, replica identity ham yo'q. Xato matni muammoni va yechimni aytadi. Yechim: `REPLICA IDENTITY FULL`. Katalogdagi belgi `relreplident` ustunida turadi.

```pg run
create table events (id int, payload text);
select relname, relreplident from pg_class where relname = 'events';
alter table events replica identity full;
select relname, relreplident from pg_class where relname = 'events';
```

```text
 relname | relreplident
---------+--------------
 events  | d
(1 row)

 relname | relreplident
---------+--------------
 events  | f
(1 row)
```

`d` default'dan `f` (full) ga o'tdi. Endi mashq: shu belgidan foydalanib butun sxemani tekshiradigan view yozamiz.

### Mashq: replica identity tekshiruvi

Starter besh jadval yaratadi: PK'li, PK'siz default, `full`, `index` va `nothing`. View esa faqat `nothing` bo'lmasa hammasini xavfsiz deb hisoblaydi. Default jadvalda PK bor-yo'qligini `pg_index` orqali tekshiring.

```pg run
create table orders (id int primary key, status text);
create table events (id int, payload text);
create table ledger (id int, amount numeric);
alter table ledger replica identity full;
create table tokens (token text not null, owner text);
create unique index tokens_uidx on tokens (token);
alter table tokens replica identity using index tokens_uidx;
create table notes (id int, body text);
alter table notes replica identity nothing;

create view replica_check as
select c.relname::text as table_name,
       case c.relreplident
         when 'd' then 'default'
         when 'f' then 'full'
         when 'i' then 'index'
         when 'n' then 'nothing'
       end as replident,
       c.relreplident <> 'n' as update_safe
from pg_class c
where c.relnamespace = 'public'::regnamespace
  and c.relkind = 'r';

select * from replica_check order by table_name;
```

```pg test
select 'view besh jadvalni beradi' as test,
       (select count(*) from replica_check) = 5 as ok;
select 'orders: default va PK bor, xavfsiz' as test,
       (select replident = 'default' and update_safe from replica_check where table_name = 'orders') as ok;
select 'events: default, PK yo''q, xavfsiz emas' as test,
       (select replident = 'default' and not update_safe from replica_check where table_name = 'events') as ok;
select 'ledger va tokens: full va index xavfsiz' as test,
       (select bool_and(update_safe) from replica_check where table_name in ('ledger', 'tokens')) as ok;
select 'notes: nothing xavfsiz emas' as test,
       (select replident = 'nothing' and not update_safe from replica_check where table_name = 'notes') as ok;
```

## Qachon qo'llamaslik kerak

- Faqat o'qish uchun nusxa va failover kerak bo'lsa fizik streaming (82-dars) oddiyroq va to'liqroq: DDL, sequence va hamma jadvallar o'zi ko'chadi, konflikt yo'q.
- Sxema tez-tez o'zgarsa va DDL'ni ikkala tomonda qo'lda bir vaqtda qo'llash qiyin bo'lsa, logical replication og'riqli: DDL ko'chmaydi va mos kelmagan sxema replikatsiyani to'xtatadi.
- Jadvallarda PK yo'q bo'lsa va `REPLICA IDENTITY FULL` hajmi katta bo'lsa, subscriber'da UPDATE va DELETE juda sekin bo'ladi.
- Ikki tomonlama (ikkala server yozuvga ochiq) replikatsiyani tayyor yechim deb o'ylamang: konfliktni hal qilish sizning zimmangizda, `origin` parametri faqat siklni oldini oladi.
- Subscriber'ni HA uchun "standby" sifatida ishlatmang: u o'zgarmagan nusxa emas va slot'lar bilan bog'liq holat promote'da yo'qoladi, failover alohida sozlanadi (87-dars).

## Production'da

- Publisher'da logical slot'ni kuzating: ishlamayotgan subscription slot orqali WAL'ni cheksiz ushlab turadi. `max_slot_wal_keep_size` va `idle_replication_slot_timeout` (83-dars).
- Publication'ga jadval qo'shishdan oldin replica identity'ni tekshiring (mashqdagi view kabi). `FULL` ni faqat zarurat bo'lsa qo'ying.
- Subscriber'da jadval sxemasini avval yarating; boshlang'ich nusxa ma'lumotni ko'chiradi, jadval strukturasini emas.
- `pg_stat_subscription`, `pg_stat_subscription_stats` (konflikt hisoblagichlari) va `pg_stat_replication_slots` view'larini monitoring'ga qo'shing. Sozlama: `max_logical_replication_workers` (default 4) va `max_sync_workers_per_subscription` (default 2), katta jadval ko'p bo'lsa oshiring.
- Xavfsizlik: replikatsiya roli `REPLICATION` atributiga va `pg_hba.conf` ruxsatiga muhtoj; publisher'dagi row security siyosatlari haqidagi hujjat ogohlantirishini o'qing.
- Katta jadvallar uchun boshlang'ich nusxa vaqtini oldindan o'lchang va shu davrda publisher'dagi slot'lar holatini kuzating (83-dars): nusxa tugamaguncha yangi slot ham, jadval sinxronlash slot'lari ham WAL'ni ushlab turadi.
- Failover: logical slot'lar standby'da bo'lmasa promote'dan keyin subscriber'lar ma'lumotdan ajraladi. `failover = true`, `sync_replication_slots` va `synchronized_standby_slots` (87-dars).
- Major yangilash uchun logical replication'dan foydalansangiz, sequence'larni 19'dagi `REFRESH SEQUENCES` bilan yoki avvalgi versiyalarda qo'lda ko'chiring, aks holda yangi serverda ID'lar to'qnashadi.

## Xulosa

- Logical decoding WAL'ni commit tartibida mantiqiy o'zgarishlarga o'giradi; output plugin formatni belgilaydi, replication slot esa pozitsiyani ushlaydi.
- Publication nimani (jadval, ustun, qator, amal), subscription kimdan olishni belgilaydi; subscriber yozuvga ochiq mustaqil server.
- UPDATE va DELETE uchun replica identity (PK, indeks yoki FULL) majburiy; yo'q bo'lsa publisher o'zgartirishni rad etadi.
- DDL va large object'lar ko'chmaydi, sequence'lar PostgreSQL 19'da alohida ko'chadi; konfliktlar replikatsiyani to'xtatadi va qo'lda hal qilinadi (SKIP ehtiyotkorlik bilan).
- Fizik replikatsiya HA va o'qish nusxasi uchun, logical esa migratsiya, versiya yangilash va tanlab ko'chirish uchun.
