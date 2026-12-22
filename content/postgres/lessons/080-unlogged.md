---
n: 80
slug: unlogged
title: "Unlogged jadvallar va WAL hajmini kamaytirish"
summary: "Unlogged jadvalning ma'lumoti WAL'ga yozilmaydi: yozish keskin tezlashadi, lekin crash yoki toza bo'lmagan to'xtatishdan keyin jadval bo'shatiladi va standby'ga ko'chmaydi. Temp jadvallar ham WAL yozmaydi, lekin bitta sessiyaga tegishli. wal_level = minimal bir tranzaksiyada yaratilgan jadvalga yozishda WAL'ni umuman o'tkazib yuboradi, lekin PITR va replikatsiyani o'chiradi. Laboratoriyada logged, unlogged va temp jadvalga yuklashning WAL hajmi, init fork, SET LOGGED narxi va wal_level sozlamalari ko'rsatiladi."
duration: 55
sources:
  - id: pg-wal-config
    note: "WAL Configuration va Populating a Database bo'limlari: COPY yoki CREATE TABLE/TRUNCATE bilan bir tranzaksiyada wal_level = minimal bo'lsa WAL yozilmaydi (xato bo'lsa fayllar baribir o'chiriladi); katta yuklash uchun archive, replikatsiyani o'chirish va yangi base backup olish; wal_level, max_wal_senders va archive_mode o'zgarishlari server qayta ishga tushishini talab qiladi va oldingi base backup'larni yaroqsiz qiladi"
  - id: pg-wal-settings
    note: "Server sozlamalari (config.sgml): wal_level (minimal, replica, logical va ularning ma'nosi), effective_wal_level (19, logical slot'lar bilan avtomatik logical), wal_skip_threshold (default 2MB), wal_compression (19: on mavjud usullardan birinchisini tanlaydi: zstd, lz4, pglz), full_page_writes; CREATE TABLE UNLOGGED va ALTER TABLE SET LOGGED hujjatlari"
  - id: rogov
    note: "Kitobdagi unlogged va temp jadvallar hamda WAL hajmi bo'limlari umumiy tasavvur uchun fon; bu darsdagi har bir fakt 19 hujjati, manba kodi (plancat.c, reinit.c) va laboratoriya natijasi bilan qayta tekshirilgan"
quiz:
  - q: "Unlogged jadvalda 10 mln qator bor. Server OOM killer tomonidan o'ldirildi va qayta ishga tushdi. Jadval bilan nima?"
    options:
      - "Hamma qator saqlanadi, chunki INSERT'lar commit qilingan va durable bo'lgan"
      - "Oxirgi checkpoint'gacha yozilgan qatorlar qoladi, keyingilari esa yo'qoladi"
      - "Jadval bo'shatiladi: crash recovery uni init fork'dagi bo'sh holatga qaytaradi"
      - "Server ishga tushmaydi, chunki jadvalni tiklash uchun WAL yozuvlari yo'q"
    answer: 2
    explain: "Hujjat: unlogged jadval crash yoki toza bo'lmagan to'xtatishdan keyin avtomatik bo'shatiladi, chunki uning o'zgarishlari WAL'da yo'q va diskdagi holati noma'lum. Recovery uni init fork'dagi bo'sh holatga qaytaradi (76-dars). Toza to'xtatishda (shutdown checkpoint) esa ma'lumot saqlanadi. Server ishga tushadi, faqat jadval bo'sh."
  - q: "Hisobot uchun oraliq natijalarni saqlaydigan jadval faqat bitta sessiyada kerak va sessiya tugagach ahamiyatsiz. Eng mos tanlov?"
    options:
      - "TEMP jadval: WAL yozmaydi, o'z sessiyasiga ko'rinadi va oxirida o'chadi"
      - "UNLOGGED jadval: WAL yozmaydi va sessiya tugagach server uni o'zi o'chirib tashlaydi"
      - "Oddiy jadval va DROP: oxirida o'chirilsa, unga WAL umuman yozilmaydi"
      - "`wal_level = minimal`: shunda oddiy jadval sessiya oxirida o'zi o'chadi"
    answer: 0
    explain: "Temp jadval ham WAL yozmaydi, lekin faqat o'z sessiyasiga ko'rinadi va sessiya (yoki tranzaksiya) oxirida o'chadi. Unlogged jadval esa doimiy: u tozalanmaydi, boshqa sessiyalarga ko'rinadi va faqat crash'dan keyin bo'shatiladi. Bu ikkinchisi to'plangan va ko'p sessiya o'qiydigan, lekin qayta yaratilishi mumkin bo'lgan ma'lumot uchun."
  - q: "ETL staging jadvali har kecha 100 mln qator yuklaydi. Jamoa jadvalni UNLOGGED qilishni o'ylayapti. Standby ham bor. Qaysi gap to'g'ri?"
    options:
      - "Standby'da jadval xatosiz o'qiladi, lekin replikatsiya bo'lmagani uchun bo'sh ko'rinadi"
      - "Jadval standby'ga replikatsiya qilinadi: streaming uni WAL'siz ko'chiradi"
      - "Jadvalda indeks yaratib bo'lmaydi, chunki indeks WAL'ni talab qiladi"
      - "Standby'da unga murojaat xato beradi, primary crash bo'lsa jadval bo'sh qoladi"
    answer: 3
    explain: "Hujjat: unlogged jadval mazmuni standby serverlarga replikatsiya qilinmaydi, standby'da unga murojaat 'cannot access temporary or unlogged relations during recovery' xatosini beradi. Indekslar ham avtomatik unlogged bo'ladi. Shuning uchun faqat qayta yaratish mumkin bo'lgan ma'lumot (staging, kesh, sessiya holati) uchun yaroqli."
  - q: "wal_level = minimal bilan CREATE TABLE va COPY bir tranzaksiyada bajarilsa, nega WAL yozilmaydi va bunga nima uchun hamma serverda ruxsat yo'q?"
    options:
      - "Server ma'lumotni commit'dan keyin ham faqat xotirada saqlaydi, bunga esa juda katta RAM kerak"
      - "Fayllar commit'da fsync qilinadi, lekin `minimal` PITR va replikatsiyani imkonsiz qiladi"
      - "Jadval vaqtincha unlogged'ga aylanadi, bunga esa superuser huquqisiz serverda ruxsat berilmaydi"
      - "CREATE TABLE katalog uchun WAL yozgani sababli COPY qatorlari ham `minimal`da WAL'ga tushadi"
    answer: 1
    explain: "Yangi yaratilgan jadvalning fayllari xato bo'lsa baribir o'chiriladi, shuning uchun uning crash-xavfsizligini WAL o'rniga commit'dagi fsync bilan ta'minlash arzonroq. Bu faqat wal_level = minimal da ishlaydi. Minimal PITR va replikatsiya uchun yetarli ma'lumot yozmaydi, shu sababli ularni (archive_mode, max_wal_senders) o'chirish va server qayta ishga tushishi kerak. Natijada oldingi base backup'lar arxiv tiklash uchun yaroqsiz."
  - q: "Katta unlogged jadvalni ALTER TABLE ... SET LOGGED qilmoqchisiz. Nima kutish kerak?"
    options:
      - "Bir lahzada tugaydi, chunki faqat katalogdagi persistence belgisi o'zgaradi"
      - "Jadval bo'shatiladi, chunki eski qatorlar WAL'da umuman yo'q"
      - "Jadval qayta yoziladi va uning butun mazmuni WAL'ga tushadi"
      - "Faqat indekslar WAL'ga yoziladi, jadval fayllari esa o'z joyida qoladi"
    answer: 2
    explain: "SET LOGGED jadvalni qayta yozadi va yangi nusxa WAL'ga yoziladi: laboratoriyada bu 5000 qatorli yuklashning WAL hajmiga yaqin chiqdi. Jadval shu vaqt davomida qulflanadi. Shuning uchun logged bo'lishi ehtimol jadvalni boshidanoq oddiy yarating. SET UNLOGGED esa arzonroq: yangi nusxa WAL'siz yoziladi."
  - q: "WAL hajmini kamaytirishning qaysi usuli ma'lumot yo'qotish yoki buzilish xavfini keltirmaydi?"
    options:
      - "`full_page_writes = off` qilish: sahifa nusxalari o'rnini keyingi checkpoint to'liq bosadi"
      - "`fsync = off` qilish: WAL diskka majburan tushirilmaydi va shu sababli hajmi kamayadi"
      - "Hamma jadvalni unlogged qilish: WAL yozilmasa, buziladigan narsa ham bo'lmaydi"
      - "`wal_compression`, uzunroq checkpoint intervali va ortiqcha indekslarni olib tashlash"
    answer: 3
    explain: "wal_compression sahifa nusxalarini siqadi (qo'shimcha CPU narxida) va hujjat bu tiklab bo'lmaydigan buzilish xavfini oshirmasligini aytadi. Checkpoint oralig'i oshsa, FPI kamayadi, lekin tiklash uzayadi (75-76-darslar). Ortiqcha indeks har yozuvda qo'shimcha WAL beradi. full_page_writes va fsync o'chirish esa buzilish xavfini keltiradi (77-dars), unlogged esa crash'da ma'lumotni yo'qotadi."
task:
  title: "Staging jadvalini WAL'siz qilish"
  prompt: |
    Boshlang'ich kod ikkita bir xil jadvalni yuklaydi: `orders` (asosiy, oddiy) va `stage` (har kecha qayta yuklanadigan staging). Har ikkalasi oddiy (logged), shuning uchun `stage` yuklash ham `orders` kabi WAL yozadi. `marks` jadvali yuklash chegaralarini saqlaydi, `answer` view'i natijani ko'rsatadi.

    `stage` jadvalini shunday o'zgartiringki, uni yuklash deyarli WAL yozmasin (staging ma'lumoti manbadan qayta yuklanishi mumkin). `answer` view'i o'zgarmaydi: u bitta qator qaytaradi, ustunlari:

    - `stage_persistence`: `stage` jadvalining `relpersistence` qiymati (`p` oddiy, `u` unlogged, `t` temp);
    - `orders_wal_bytes`: `orders` yuklashga ketgan WAL baytlari;
    - `stage_wal_bytes`: `stage` yuklashga ketgan WAL baytlari.

    Tekshiruv jadval va indeksning turini, ikkala jadvalda 3000 qator borligini va `stage` WAL hajmi `orders` dan keskin kichikligini tekshiradi.
  lang: sql
  starter: |
    create table orders (id int primary key, payload text);
    create table stage (id int primary key, payload text);
    create table marks (step text, lsn pg_lsn);

    insert into marks select 'o0', pg_current_wal_insert_lsn();
    insert into orders select g, repeat('x', 50) from generate_series(1, 3000) g;
    insert into marks select 'o1', pg_current_wal_insert_lsn();
    insert into stage select g, repeat('x', 50) from generate_series(1, 3000) g;
    insert into marks select 's1', pg_current_wal_insert_lsn();

    create view answer as
    select (select relpersistence::text from pg_class where relname = 'stage') as stage_persistence,
           (select lsn from marks where step = 'o1') - (select lsn from marks where step = 'o0') as orders_wal_bytes,
           (select lsn from marks where step = 's1') - (select lsn from marks where step = 'o1') as stage_wal_bytes;

    select * from answer;
  solution: |
    create table orders (id int primary key, payload text);
    create unlogged table stage (id int primary key, payload text);
    create table marks (step text, lsn pg_lsn);

    insert into marks select 'o0', pg_current_wal_insert_lsn();
    insert into orders select g, repeat('x', 50) from generate_series(1, 3000) g;
    insert into marks select 'o1', pg_current_wal_insert_lsn();
    insert into stage select g, repeat('x', 50) from generate_series(1, 3000) g;
    insert into marks select 's1', pg_current_wal_insert_lsn();

    create view answer as
    select (select relpersistence::text from pg_class where relname = 'stage') as stage_persistence,
           (select lsn from marks where step = 'o1') - (select lsn from marks where step = 'o0') as orders_wal_bytes,
           (select lsn from marks where step = 's1') - (select lsn from marks where step = 'o1') as stage_wal_bytes;

    select * from answer;
  solutionNotes: |
    - `CREATE UNLOGGED TABLE` jadval va uning indekslarini (shu jumladan `PRIMARY KEY` indeksini) unlogged qiladi: ularning o'zgarishlari WAL'ga yozilmaydi. `stage_wal_bytes` shunda faqat tranzaksiya commit yozuvi va chegara mark'ining WAL'iga teng bo'ladi.
    - `orders` oddiy qoladi: uning har qatori uchun `Heap INSERT` va indeks yozuvi WAL'ga tushadi. Shuning uchun `orders_wal_bytes` yuzlab kilobayt, `stage_wal_bytes` esa bir necha yuz bayt.
    - Alternativ: yuklangandan keyin `ALTER TABLE stage SET UNLOGGED` ishlaydi, lekin u jadvalni qayta yozadi. Yuklashdan oldin `UNLOGGED` deb yaratish arzonroq. Teskari yo'nalish (`SET LOGGED`) esa butun jadvalni WAL'ga yozadi.
    - Narxi: crash'dan yoki toza bo'lmagan to'xtatishdan keyin `stage` bo'sh bo'ladi va standby'ga ko'chmaydi, shuning uchun uni manbadan qayta yuklash mumkin bo'lishi shart.
  checklist:
    - "stage jadvali unlogged (relpersistence = 'u')"
    - "stage jadvalining PRIMARY KEY indeksi ham unlogged"
    - "Ikkala jadvalda 3000 qatordan"
    - "stage yuklash WAL hajmi orders yuklashdan keskin kichik"
---

## Muammo

Analitika jamoasi har kecha ETL ishga tushiradi: tashqi tizimlardan 50 million qator `stage_events` jadvaliga yuklanadi, keyin tozalangan natija asosiy jadvalga o'tadi. Staging jadvali har safar `TRUNCATE` qilinib, noldan to'ldiriladi. Muammo: har qator WAL'ga yoziladi, WAL arxivga ketadi, standby'ga oqadi, disk va tarmoq to'ladi. Lekin staging jadvalning o'zi hech kimga kerak emas: crash bo'lsa ETL'ni yana ishga tushirish kifoya.

Bu dars "hamma jadval WAL yozishi shartmi?" savoliga javob beradi. Unlogged va temp jadvallar nimani yo'qotadi, `wal_level = minimal` nimani beradi va nimani qaytarib bo'lmas qiladi, qolgan holatlarda WAL hajmini qanday xavfsiz kamaytirish mumkin. 73-79-darslardagi WAL, checkpoint, recovery va backup tushunchalariga tayanamiz.

## Asosiy g'oya

### Unlogged jadval

`CREATE UNLOGGED TABLE` jadvalini yaratganda uning mazmuni WAL'ga yozilmaydi. Hujjatga ko'ra bu uni "ancha tezroq" qiladi, lekin narxi bor:

- crash yoki toza bo'lmagan to'xtatishdan keyin jadval avtomatik bo'shatiladi (toza to'xtatishda saqlanadi);
- jadval mazmuni standby serverlarga replikatsiya qilinmaydi;
- unlogged jadvalda yaratilgan indekslar avtomatik unlogged bo'ladi;
- u bilan birga yaratilgan sequence'lar (identity yoki serial uchun) ham unlogged;
- bo'lingan (partitioned) jadvallar uchun qo'llab-quvvatlanmaydi.

Nega bo'shatiladi? WAL'siz server crash'dan keyin sahifalar qaysi holatda ekanini bilmaydi: yarim yozilgan sahifa bo'lishi mumkin, tiklash uchun yozuv ham yo'q. Eng xavfsiz yo'l: jadvalni bo'sh holatga qaytarish. Buning uchun har unlogged jadval uchun alohida `init` fork bor: bo'sh jadvalning "boshlang'ich nusxasi". Recovery paytida (76-dars) server unlogged jadvalning asosiy fork'ini o'chiradi va init fork'ni uning o'rniga nusxalaydi (`reinit.c`). Shuning uchun crash'dan keyin unlogged jadval mavjud, lekin bo'sh.

Standby'da unlogged jadvalni o'qib bo'lmaydi: planner bunday murojaatni `cannot access temporary or unlogged relations during recovery` xatosi bilan rad etadi (`plancat.c`). Unlogged jadval primary bilan failover'dan keyin ham bo'sh bo'ladi.

### Temp jadval

`CREATE TEMP TABLE` ham WAL yozmaydi, lekin boshqa sabab bilan: temp jadval faqat o'z sessiyasiga ko'rinadi va sessiya (yoki `ON COMMIT` qoidasi bo'yicha tranzaksiya) oxirida o'chadi. Uning crash'dan keyin yashashi kerak emas. Shuning uchun temp jadval natijani oraliq saqlash uchun, unlogged esa ko'p sessiya ko'radigan, lekin yo'qolsa mayli bo'lgan doimiy ma'lumot (keshlash, staging) uchun.

| Tur | `relpersistence` | WAL | Ko'rinishi | Crash'dan keyin |
|---|---|---|---|---|
| Oddiy | `p` | yoziladi | hamma sessiya | saqlanadi |
| Unlogged | `u` | yozilmaydi | hamma sessiya | bo'shatiladi |
| Temp | `t` | yozilmaydi | faqat o'z sessiyasi | mavjud emas |

### wal_level = minimal

`wal_level` WAL'ga qancha ma'lumot yozilishini belgilaydi: `minimal`, `replica` (default) va `logical`. Har daraja oldingilarini o'z ichiga oladi. `minimal` faqat crash yoki immediate to'xtatishdan tiklash uchun kerakli ma'lumotni qoldiradi. U yaratilgan yoki qayta yozilgan doimiy jadvalning qatorlarini WAL'ga umuman yozmaydi. Hujjat bunday optimizatsiyani boshlaydigan buyruqlarni sanaydi: `ALTER ... SET TABLESPACE`, `CLUSTER`, `CREATE TABLE`, `REFRESH MATERIALIZED VIEW` (CONCURRENTLY'siz), `REINDEX` va `TRUNCATE`. Yuklash qo'llanmasiga ko'ra `COPY` shunday bir tranzaksiyada yaratilgan yoki `TRUNCATE` qilingan jadvalga eng tez ishlaydi: WAL yozilmaydi, chunki xato bo'lsa bu fayllar baribir o'chiriladi, va crash-xavfsizlik commit'dagi `fsync` bilan ta'minlanadi.

Narxi katta. `minimal` PITR uchun yetarli ma'lumot yozmaydi: `archive_mode` yoqilmaydi, `max_wal_senders` nolga teng bo'lmasa server ishga tushmaydi. `wal_level` faqat server ishga tushganda o'zgaradi (qayta ishga tushirish kerak) va oldin olingan base backup'lar PITR va standby uchun yaroqsiz bo'lib qoladi. Shuning uchun `minimal` odatda bir martalik katta yuklash yoki repetitsiya uchun, undan keyin yangi base backup olinadi (79-dars).

### SET LOGGED va SET UNLOGGED

`ALTER TABLE ... SET LOGGED` unlogged jadvalni oddiyga, `SET UNLOGGED` esa teskarisiga aylantiradi (temp jadvalga qo'llanmaydi, bo'lingan jadvalda qo'llab-quvvatlanmaydi). Ikkalasi jadvalni qayta yozadi. Laboratoriyada `SET LOGGED` butun jadval mazmunini WAL'ga yozishini ko'ramiz: bu "arzon" o'zgarish emas. Shuning uchun staging jadvalini baribir kerak bo'lsa logged qilish rejalashtirilsa, uni oldindan oddiy yaratgan ma'qul.

### FPI va yozuvlar hajmi

Unlogged va minimal'dan boshqa yo'l: yozilayotgan WAL'ni optimallashtirish. Eng katta ulush ko'pincha sahifa nusxalari (FPI, 74-dars): har sahifaning checkpoint'dan keyingi birinchi o'zgarishida. Variantlar:

- `wal_compression` FPI'ni siqadi. Hujjat: bu tiklab bo'lmaydigan buzilish xavfini oshirmaydi, lekin CPU talab qiladi. 19 da `on` qiymati mavjud usullardan birinchisini (zstd, lz4, pglz) tanlaydi, default `off`.
- Checkpoint oralig'ini oshirish (`checkpoint_timeout`, `max_wal_size`): FPI kamayadi, lekin tiklash uzayadi (75-76-darslar).
- Ortiqcha indekslarni olib tashlash: har indeks har yozuvda qo'shimcha WAL yozadi.
- Yozuvlarni guruhlash: `COPY` yozuvlarni ommaviy yozadi (`Heap2 MULTI_INSERT`), `INSERT ... SELECT` esa har qator uchun alohida `Heap INSERT` yozadi.
- `full_page_writes = off` ham hajmni kamaytiradi, lekin buzilish xavfi bor (77-dars).

## Chuqurroq: effective_wal_level, wal_skip_threshold va tozalash

### effective_wal_level (19)

`wal_level = replica` bo'lsa ham tizim kerak bo'lganda avtomatik `logical` darajaga ko'tariladi: birinchi logical replication slot yaratilganda, oxirgisi o'chirilganda yoki bekor qilinganda esa `replica` ga qaytadi. Haqiqiy darajani `effective_wal_level` parametri ko'rsatadi (standby'larda u eng yuqoridagi serverning qiymatiga teng). Demak `wal_level` ni `replica` qoldirib, logical replikatsiyani slot yaratilgandagina yoqish mumkin (84-darsda batafsil). `logical` WAL hajmini oshiradi, ayniqsa `REPLICA IDENTITY FULL` jadvallarda ko'p `UPDATE` va `DELETE` bo'lsa.

### wal_skip_threshold

`wal_level = minimal` bo'lib, tranzaksiya doimiy jadvalni yaratgan yoki qayta yozgan bo'lsa, commit'da yangi ma'lumot ikki yo'lning biri bilan saqlanadi: u `wal_skip_threshold` dan kichik bo'lsa WAL'ga yoziladi, kattaroq bo'lsa tegishli fayllar `fsync` qilinadi. Default 2MB (birliksiz qiymat kilobayt). Saqlash qurilmasiga qarab uni o'zgartirish parallel tranzaksiyalarni sekinlatadigan commit'larga yordam berishi mumkin.

### Recovery va init fork

76-darsdan: REDO tugagach `ResetUnloggedRelations` unlogged jadvallarni tozalaydi. Shuningdek oddiy checkpoint unlogged jadvalning iflos buffer'larini yozmaydi (75-dars): ular faqat shutdown yoki end-of-recovery checkpoint'da, yoki `FLUSH_UNLOGGED` bilan diskka tushadi (`bufmgr.c`). Shuning uchun toza to'xtatishda unlogged ma'lumot saqlanadi, crash'da esa yo'q.

### COPY va yuklash

Yuklash qo'llanmasi (Populating a Database) bir nechta qoida beradi: ko'p qatorni bitta `COPY` bilan yuklang, `INSERT` ketma-ketligi bilan emas; agar `COPY` ni ishlata olmasangiz, tayyorlangan (`PREPARE`) `INSERT` ishlating; avtokommit'ni o'chiring yoki katta paketlarni bitta tranzaksiyaga yig'ing. Yuklashdan keyin `ANALYZE` bajaring. Hujjat katta yuklashda indekslarni jadval to'ldirilgandan keyin qurishni ham tavsiya etadi: indeksni bir martada qurish har qatorni alohida indeksga qo'shishdan tezroq.

## Misol: laboratoriyada WAL hajmi

Laboratoriya PGlite'da: crash va standby yo'q, shuning uchun bo'shatish va replikatsiyani ko'rsata olmaymiz. Lekin WAL hajmi farqini `pg_walinspect` bilan o'lchaymiz. LSN'larni tuzatish uchun marklarni temp jadvalga yozamiz (uning o'zi WAL yozmaydi).

Avval jadval turlari va init fork:

```pg run
create table lg (id int primary key, v text);
create unlogged table ul (id int primary key, v text);
create temp table tm (id int primary key, v text);

select relname, relpersistence::text as persistence
from pg_class
where relname in ('lg', 'lg_pkey', 'ul', 'ul_pkey', 'tm', 'tm_pkey')
order by relname;

select pg_relation_size('ul', 'init') as ul_init_hajmi,
       pg_relation_size('ul_pkey', 'init') > 0 as ul_pkey_init_bor,
       pg_relation_size('lg_pkey', 'init') as lg_pkey_init_hajmi;
```

```text
 relname | persistence
---------+-------------
 lg      | p
 lg_pkey | p
 tm      | t
 tm_pkey | t
 ul      | u
 ul_pkey | u
(6 rows)

 ul_init_hajmi | ul_pkey_init_bor | lg_pkey_init_hajmi
---------------+------------------+--------------------
 0             | t                | 0
(1 row)
```

Indekslar jadval bilan birga unlogged (`u`) yoki temp (`t`). Unlogged jadvalning init fork'i bo'sh (hajmi 0), indeksniki esa bo'sh indeksning metasahifasini saqlaydi (hajmi noldan katta). Oddiy jadval indeksida init fork yo'q, shuning uchun hajm 0.

Endi yuklash: bir xil 5000 qatorni oddiy, unlogged va temp jadvalga qo'shamiz. Natijani baytlarda emas (u o'zgaruvchan), nisbatlarda va yozuv turlarida ko'rsatamiz:

```pg run
create extension pg_walinspect;
create table lg (id int primary key, v text);
create unlogged table ul (id int primary key, v text);
create temp table tm (id int primary key, v text);
create temp table w (step text, lsn pg_lsn);

insert into w select 'lg0', pg_current_wal_insert_lsn();
insert into lg select g, repeat('x', 50) from generate_series(1, 5000) g;
insert into w select 'lg1', pg_current_wal_insert_lsn();
insert into ul select g, repeat('x', 50) from generate_series(1, 5000) g;
insert into w select 'ul1', pg_current_wal_insert_lsn();
insert into tm select g, repeat('x', 50) from generate_series(1, 5000) g;
insert into w select 'tm1', pg_current_wal_insert_lsn();

select (select lsn from w where step = 'lg1') - (select lsn from w where step = 'lg0') > 500000 as oddiy_katta_wal,
       (select lsn from w where step = 'ul1') - (select lsn from w where step = 'lg1') < 1000 as unlogged_deyarli_nol,
       (select lsn from w where step = 'tm1') - (select lsn from w where step = 'ul1') < 1000 as temp_deyarli_nol;

select resource_manager, record_type, count(*) as soni
from pg_get_wal_records_info((select lsn from w where step = 'lg0'), (select lsn from w where step = 'lg1'))
where record_type like 'INSERT%'
group by 1, 2
order by 3 desc;
```

```text
 oddiy_katta_wal | unlogged_deyarli_nol | temp_deyarli_nol
-----------------+----------------------+------------------
 t               | t                    | t
(1 row)

 resource_manager | record_type  | soni
------------------+--------------+------
 Btree            | INSERT_LEAF  | 4987
 Heap             | INSERT       | 4948
 Heap             | INSERT+INIT  | 52
 Btree            | INSERT_UPPER | 12
(4 rows)
```

Oddiy jadvalga 5000 qator yuzlab kilobayt WAL berdi (hisobotdagi chegara 500000 bayt, aniq son o'zgaruvchan), unlogged va temp esa deyarli nol: faqat tranzaksiya commit yozuvi qoladi. Yozuvlar kesimi: har qator uchun alohida `Heap INSERT` (yoki sahifa boshlanishida `INSERT+INIT`) va indeks uchun `Btree INSERT_LEAF`: ular yig'indisida 5000 ta heap yozuvi va indeks yozuvlari. `INSERT ... SELECT` ommaviy yozmaydi.

`SET LOGGED` va `SET UNLOGGED` narxi:

```pg run
create unlogged table ul (id int primary key, v text);
insert into ul select g, repeat('x', 50) from generate_series(1, 5000) g;
create extension pg_walinspect;
create temp table w (step text, lsn pg_lsn);

insert into w select 'a', pg_current_wal_insert_lsn();
alter table ul set logged;
insert into w select 'b', pg_current_wal_insert_lsn();
alter table ul set unlogged;
insert into w select 'c', pg_current_wal_insert_lsn();

select (select lsn from w where step = 'b') - (select lsn from w where step = 'a') > 500000 as set_logged_butun_jadvalni_yozadi,
       (select lsn from w where step = 'c') - (select lsn from w where step = 'b') < 100000 as set_unlogged_arzon,
       (select relpersistence::text from pg_class where relname = 'ul') as hozirgi_turi;
```

```text
 set_logged_butun_jadvalni_yozadi | set_unlogged_arzon | hozirgi_turi
----------------------------------+--------------------+--------------
 t                                | t                  | u
(1 row)
```

`SET LOGGED` jadval mazmunini WAL'ga yozdi (yuklash hajmiga yaqin). `SET UNLOGGED` esa jadvalni qayta yozadi, lekin yangi nusxa WAL'siz bo'lgani uchun ancha arzon (qolgan hajm katalog yozuvlari).

Sozlamalar:

```pg run
select name, setting, unit
from pg_settings
where name in ('wal_level', 'effective_wal_level', 'wal_skip_threshold', 'wal_compression',
               'full_page_writes', 'max_wal_senders', 'archive_mode')
order by name;
```

```text
 name                | setting | unit
---------------------+---------+------
 archive_mode        | off     | NULL
 effective_wal_level | replica | NULL
 full_page_writes    | on      | NULL
 max_wal_senders     | 10      | NULL
 wal_compression     | off     | NULL
 wal_level           | replica | NULL
 wal_skip_threshold  | 2048    | kB
(7 rows)
```

Laboratoriya `wal_level = replica`; `effective_wal_level` ham `replica` (logical slot yo'q). `wal_skip_threshold` 2048 kilobayt (2MB), default.

### Mashq: staging jadvalini WAL'siz qilish

Starter `orders` va `stage` jadvallarini bir xil usulda yuklaydi. `stage` ni shunday o'zgartiringki, uni yuklash deyarli WAL yozmasin.

```pg run
create table orders (id int primary key, payload text);
create table stage (id int primary key, payload text);
create table marks (step text, lsn pg_lsn);

insert into marks select 'o0', pg_current_wal_insert_lsn();
insert into orders select g, repeat('x', 50) from generate_series(1, 3000) g;
insert into marks select 'o1', pg_current_wal_insert_lsn();
insert into stage select g, repeat('x', 50) from generate_series(1, 3000) g;
insert into marks select 's1', pg_current_wal_insert_lsn();

create view answer as
select (select relpersistence::text from pg_class where relname = 'stage') as stage_persistence,
       (select lsn from marks where step = 'o1') - (select lsn from marks where step = 'o0') as orders_wal_bytes,
       (select lsn from marks where step = 's1') - (select lsn from marks where step = 'o1') as stage_wal_bytes;

select * from answer;
```

```pg test
select 'answer view bitta qator qaytaradi' as test,
       (select count(*) from answer) = 1 as ok;
select 'stage jadvali unlogged' as test,
       (select stage_persistence from answer) = 'u' as ok;
select 'stage indeksi ham unlogged' as test,
       (select relpersistence::text from pg_class where relname = 'stage_pkey') = 'u' as ok;
select 'ikkala jadvalda 3000 qator' as test,
       (select count(*) from orders) = 3000 and (select count(*) from stage) = 3000 as ok;
select 'stage yuklash WAL hajmi orders dan keskin kichik' as test,
       (select stage_wal_bytes from answer) * 50 < (select orders_wal_bytes from answer) as ok;
```

## Qachon qo'llamaslik kerak

- Unlogged jadvalni yagona manbasi bo'lgan ma'lumot uchun ishlatmang: buyurtma, to'lov, foydalanuvchi ma'lumoti. Crash'da u yo'qoladi va tiklab bo'lmaydi.
- Unlogged jadvalni standby'dan o'qiladigan yoki failover'dan keyin ham kerak bo'ladigan ma'lumot uchun ishlatmang: u replikatsiya qilinmaydi, standby'da murojaat xato beradi.
- `wal_level = minimal` ni arxivlash yoki replikatsiyasi bo'lgan production'da yoqmang: PITR va standby ishlamaydi, oldingi base backup'lar yaroqsiz bo'ladi. Faqat bir martalik yuklash oynasida va keyin yangi backup bilan.
- `ALTER TABLE ... SET LOGGED` ni katta jadvalda "yengil" deb o'ylamang: u jadvalni qayta yozadi va hammasini WAL'ga yozadi, shu vaqt davomida jadval qulflanadi.
- `full_page_writes = off` bilan WAL'ni "tejash"ga urinmang (77-dars). Avval `wal_compression`, checkpoint oralig'i va indekslarni ko'ring.
- Laboratoriyadagi baytlarni real server uchun qiymat deb olmang: PGlite'da standby, arxiv va crash yo'q, biz faqat WAL yozuvlarini o'lchadik.

## Production'da

- Aniqlang, WAL qayerdan keladi: `pg_stat_wal` (`wal_bytes`, `wal_fpi`, 19 dagi `wal_fpi_bytes`) va `pg_walinspect` dagi `pg_get_wal_stats` bilan resource manager kesimida. FPI ulushi katta bo'lsa, `wal_compression` va checkpoint oralig'ini ko'ring; indeks ulushi katta bo'lsa, indekslarni qayta ko'rib chiqing.
- Qayta yaratish mumkin bo'lgan jadvallar (staging, kesh, sessiya holati, materialized natijalar) uchun `UNLOGGED` ni qo'llang. Ilovada bo'sh jadvalni aniqlash va qayta yuklash mantig'ini ko'zda tuting: crash'dan keyin jadval mavjud, lekin bo'sh.
- Katta bir martalik yuklashda (migratsiya) rejalashtiring: `COPY` ni `CREATE TABLE` yoki `TRUNCATE` bilan bir tranzaksiyada bajaring; agar `wal_level = minimal` ga o'tish mumkin bo'lsa (replika va arxiv yo'q), WAL umuman yozilmaydi, so'ng yangi base backup oling.
- Hamma staging jadvallarini unlogged qilsangiz, ularning crash'dan keyin bo'shligini monitoring'da belgilang (jadval hajmi nolga tushsa ETL'ni qayta ishga tushirish).
- `wal_compression` ni yoqishdan oldin CPU yukini va WAL hajmini oldin va keyin o'lchang. Katta hajmli yozuvda foyda katta, lekin tiklash paytida dekompressiya ham bo'ladi (76-dars).
- `effective_wal_level` ni kuzating: logical slot qo'shilsa WAL hajmi oshishi mumkin (84-darsda batafsil).

## Xulosa

- Unlogged jadval WAL yozmaydi: yuklash deyarli bepul, lekin crash yoki toza bo'lmagan to'xtatishdan keyin jadval bo'shatiladi va standby'ga ko'chmaydi. Indekslar va identity sequence'lar ham unlogged.
- Temp jadval ham WAL yozmaydi, lekin bitta sessiyaga tegishli va sessiya tugaganda o'chadi.
- `wal_level = minimal` bir tranzaksiyada yaratilgan yoki qayta yozilgan jadvalga yozishda WAL'ni umuman o'tkazib yuboradi (commit'da fsync bilan), lekin PITR va replikatsiyani o'chiradi, qayta ishga tushirishni talab qiladi va oldingi base backup'larni yaroqsiz qiladi.
- `SET LOGGED` butun jadvalni WAL'ga yozadi (qimmat), `SET UNLOGGED` arzonroq. Staging jadvalini boshidan unlogged yarating.
- Xavfsiz tejash: `wal_compression`, uzoqroq checkpoint intervali, ortiqcha indekslarni olib tashlash va `COPY` bilan ommaviy yuklash. `fsync` yoki `full_page_writes` ni o'chirish xavfli.
- 19 da `effective_wal_level` logical slot'lar bilan `replica` darajasini avtomatik ko'taradi. Keyingi dars: data checksums, korrupsiya va amcheck.
