---
n: 45
slug: gist-spgist
title: "GiST va SP-GiST"
summary: "GiST muvozanatli daraxt bo'lib, ichki tugunlarda qamrab oluvchi predikat (masalan bounding box) saqlaydi: oraliq, geometriya, inet va eng yaqin qo'shni (KNN) qidiruvi, exclusion constraint. Predikatlar kesishgani uchun qidiruv bir necha shoxga tushishi mumkin. SP-GiST fazoni kesishmaydigan bo'laklarga bo'ladigan muvozanatsiz daraxt (quad-tree, k-d tree, radix tree): text prefiks qidiruvi va point'lar. Ikkalasining cheklovlari, PostgreSQL 19 da inet/cidr uchun core GiST opclass, pageinspect bilan GiST sahifalari."
duration: 55
sources:
  - id: pg-gist
    note: "GiST Indexes bo'limi: Generalized Search Tree, ichki o'rnatilgan operator class'lar jadvali (box_ops, point_ops, range_ops, inet_ops va boshqalar), ordering operatorlar (KNN), consistent/penalty/picksplit/distance/fetch metodlari, sorted va buffered qurish usullari, buffering parametri"
  - id: pg-spgist
    note: "SP-GiST Indexes bo'limi: space-partitioned GiST, quad-tree, k-d tree va radix tree kabi muvozanatsiz daraxtlar, ichki o'rnatilgan opclass'lar (text_ops, quad_point_ops, kd_point_ops, range_ops), leaf va inner tuple bitta sahifaga sig'ishi, longValuesOK"
  - id: rogov
    note: "Kitobning GiST va SP-GiST haqidagi qismlari (PostgreSQL 14 bo'yicha) fon sifatida; xossalar, 19 dagi inet/cidr o'zgarishi va laboratoriya natijalari 19 hujjati, release-19.sgml va manba kodi bilan qayta tekshirilgan"
quiz:
  - q: "Nuqtalar jadvalida GiST indeks bor. Kichik to'rtburchak ichidagi nuqtalarni qidirishda ba'zan indeksning bir necha shoxiga tushish kerak bo'ladi. Nega?"
    options:
      - "GiST muvozanatsiz daraxt, shuning uchun har qidiruvda yo'l uzunligi turlicha bo'ladi"
      - "Ichki tugunlardagi bounding box'lar o'zaro kesishib, nuqta bir nechtasiga tushishi mumkin"
      - "GiST chegaradagi nuqtani ikkala qo'shni bo'lakka yozib, ikki marta saqlaydi"
      - "Indeks lossy bo'lgani uchun har so'rovda daraxtning barcha shoxlari aylanadi"
    answer: 1
    explain: "GiST balanced, lekin bolalar predikatlari (laboratoriyada root'dagi uch box) bir-biriga kirib turadi, shuning uchun so'rov shartiga mos keladigan har bola tekshiriladi. SP-GiST'da esa bo'laklar kesishmaydi. GiST'ni muvozanatsiz deyish noto'g'ri (muvozanatsiz bu SP-GiST), indeks butun daraxtni aylanmaydi va qiymatlar ikki marta saqlanmaydi."
  - q: "places(loc point) ustida GiST indeks bor. ORDER BY loc <-> point(5000, 5000) LIMIT 5 laboratoriyada Index Scan va 8 buffer, indekssiz Sort + Seq Scan va yuzlab buffer berdi. Indeks buni nega qila oladi?"
    options:
      - "GiST nuqtalarni har qanday so'rov nuqtasiga masofa bo'yicha tartiblab saqlaydi"
      - "Planner LIMIT 5 ni indeksdan oldin qo'llab, beshta qator topilishi bilan to'xtaydi"
      - "GiST ordering operatorni qo'llaydi: nuqtalarni masofa tartibida qaytaradi (KNN)"
      - "Index Scan LIMIT bilan istalgan indeks turida saralashsiz eng yaqinlarini beradi"
    answer: 2
    explain: "GiST va SP-GiST ordering operatorlarni (amcanorderbyop) qo'llaydi: distance metodi bo'yicha eng yaqin shoxdan boshlab nuqtalar masofa tartibida chiqadi (KNN). Indeksda nuqtalar masofa bo'yicha tartiblanmagan, masofa so'rov nuqtasiga bog'liq. GIN va BRIN bunday xizmat bermaydi."
  - q: "bookings jadvalida EXCLUDE USING gist (room WITH =, during WITH &&) cheklovi bor. Qaysi INSERT rad etiladi?"
    options:
      - "Xuddi shu xonada [10:00, 12:00) bor, yangi qator: shu xona, [11:30, 12:30)"
      - "Xuddi shu xonada [10:00, 12:00) bor, yangi qator: shu xona, [12:00, 13:00)"
      - "Xuddi shu xonada [10:00, 12:00) bor, yangi qator: boshqa xona, [11:00, 12:30)"
      - "Xuddi shu xonada [10:00, 12:00) bor, yangi qator: shu xona, [9:00, 10:00)"
    answer: 0
    explain: "Cheklov: xona teng va oraliqlar kesishsa (&&) ziddiyat. Shu xonada [11:30, 12:30) va [10:00, 12:00) kesishadi. Chegarasi yarim ochiq [) oraliqlarda [12:00, 13:00) va [9:00, 10:00) oldingi oraliq bilan umumiy nuqtaga ega emas. Boshqa xonadagi qator xona sharti (=) bo'yicha farqlanadi. Laboratoriyada aynan shu ziddiyat xatosi chiqdi."
  - q: "Exclusion constraint'ni (room integer WITH =, during tstzrange WITH &&) GiST bilan yaratish uchun nima kerak bo'ladi?"
    options:
      - "Hech narsa: core GiST integer uchun = opclass'ini o'zi biladi"
      - "btree_gist extension'i: integer = uchun GiST opclass beradi"
      - "pg_trgm extension'i: integer qiymatlarga GiST opclass qo'shadi"
      - "Jadvalni room bo'yicha partitsiyalab, during'ni GiST'ga qo'yish"
    answer: 1
    explain: "Range tiplari uchun GiST opclass core'da bor, lekin integer uchun yo'q: = operatorini GiST indeksida ishlatish uchun btree_gist kerak. Shuning uchun xona ID (=) va vaqt oralig'i (&&) aralash cheklovlarda odatda btree_gist o'rnatiladi. pg_trgm matn o'xshashligi uchun."
  - q: "path ustida spgist (text_ops) indeks bor. Qaysi so'rov undan foydalana olmaydi?"
    options:
      - "WHERE path ^@ '/api/v2/orders/'"
      - "WHERE path = '/api/v2/orders/abc'"
      - "WHERE path LIKE '/api/v2/orders/a%'"
      - "WHERE path LIKE '%abc'"
    answer: 3
    explain: "Radix tree matnni prefiks bo'yicha bo'ladi, shuning uchun prefiks (^@ va u orqali LIKE 'prefiks%') va tenglik tez. Oxiri bo'yicha LIKE '%abc' daraxtning bo'linish qoidasiga mos kelmaydi va laboratoriyada Seq Scan chiqdi. Bunday qidiruv uchun pg_trgm (49-darsda)."
  - q: "PostgreSQL 19 ga ko'tarilgandan keyin inet ustidagi GiST indeksi haqida nima to'g'ri?"
    options:
      - "Core'da inet uchun GiST opclass yo'q, shuning uchun btree_gist hamon shart"
      - "GiST'ning inet qo'llovi olib tashlangan, o'rniga B-tree yoki SP-GiST kerak"
      - "Default opclass endi core'dagi inet_ops, btree_gist'niki esa xatoli"
      - "Hech narsa o'zgarmagan: default opclass hamon btree_gist'ning gist_inet_ops"
    answer: 2
    explain: "Release notes: inet va cidr uchun default opclass btree_gist'dan core GiST'ga (inet_ops) o'tkazildi, chunki btree_gist opclass'lari kerakli qatorlarni chiqarib yubora olardi; ularni ishlatadigan indeksli klasterni pg_upgrade ko'tarmaydi. Laboratoriyada btree_gist'siz `CREATE INDEX ... USING gist (ip)` inet_ops bilan yaratiladi va `<<=` so'rovi indeksdan o'tadi."
  - q: "UNIQUE (emp, during WITHOUT OVERLAPS) cheklovi (temporal key) ichkarida qanday ishlaydi?"
    options:
      - "Oddiy B-tree UNIQUE indeksi bilan: (emp, during) juftligi tengligi tekshiriladi"
      - "Ichki triggerlar bilan, indekssiz: har INSERT mavjud oraliqlarni o'qib chiqadi"
      - "Hash indeks bilan: emp va during qiymatlari bitta hash kodga birlashtiriladi"
      - "GiST asosidagi exclusion constraint sifatida: emp uchun =, during uchun &&"
    answer: 3
    explain: "Hujjatga ko'ra WITHOUT OVERLAPS cheklovi EXCLUDE USING GIST (emp WITH =, during WITH &&) kabi ishlaydi. Laboratoriyada xato xabari ham 'violates exclusion constraint' deydi. B-tree va hash oraliq kesishishini tekshira olmaydi, triggerlar esa parallel tranzaksiyalarda ishonchsiz."
task:
  title: "Xonalar uchun exclusion constraint"
  prompt: |
    `reservations` jadvalida (xona, vaqt oralig'i) juftliklari bor, lekin bir xonaning ikki bandligi kesishib qolishining oldini oladigan cheklov yo'q. `btree_gist` allaqachon o'rnatilgan.

    Vazifa: `no_overlap` nomli exclusion constraint qo'shing: bir xil `room` (tenglik) va kesishuvchi `during` (`&&`) qatorlar birga yashay olmasin; cheklov GiST indeksi bilan ishlasin. Tekshiruv cheklovning mavjudligini, indeks turini, ta'rifini va xatti-harakatini tekshiradi: kesishuvchi bandlik rad etiladi, qo'shni bandlik (oldingisi tugagan joyda boshlanadigan) va boshqa xonadagi bir vaqtli bandlik esa qabul qilinadi.
  lang: sql
  starter: |
    create extension btree_gist;

    create table reservations (
      id int generated always as identity primary key,
      room int not null,
      during tstzrange not null
    );

    insert into reservations (room, during) values
      (1, '[2026-03-01 10:00+00, 2026-03-01 12:00+00)'),
      (1, '[2026-03-01 14:00+00, 2026-03-01 15:00+00)'),
      (2, '[2026-03-01 10:00+00, 2026-03-01 11:00+00)');

    -- Shu yerdan pastga yozing: no_overlap cheklovi.

    select conname, contype from pg_constraint where conrelid = 'reservations'::regclass order by conname;
  solution: |
    create extension btree_gist;

    create table reservations (
      id int generated always as identity primary key,
      room int not null,
      during tstzrange not null
    );

    insert into reservations (room, during) values
      (1, '[2026-03-01 10:00+00, 2026-03-01 12:00+00)'),
      (1, '[2026-03-01 14:00+00, 2026-03-01 15:00+00)'),
      (2, '[2026-03-01 10:00+00, 2026-03-01 11:00+00)');

    -- Shu yerdan pastga yozing: no_overlap cheklovi.
    alter table reservations
      add constraint no_overlap exclude using gist (room with =, during with &&);

    select conname, contype from pg_constraint where conrelid = 'reservations'::regclass order by conname;
  solutionNotes: |
    - Exclusion constraint "ikki qator berilgan operatorlar bo'yicha bir vaqtda to'g'ri kelmasin" degan umumiy cheklov: `room WITH =` va `during WITH &&` birga "bir xil xona va kesishuvchi vaqt" bo'lmasin degani.
    - Cheklovni GiST indeksi tekshiradi; `room` (integer) uchun `=` operatorini GiST'da ishlatish `btree_gist` ni talab qiladi, shuning uchun starter uni o'rnatadi.
    - Oraliq `[)` (pastki chegara kiradi, yuqori kirmaydi), shuning uchun 12:00 da tugagan bandlik va 12:00 da boshlangan bandlik kesishmaydi.
    - Cheklov mavjud qatorlar tekshiruvidan o'tadi: starter ma'lumotlarida kesishish yo'q, aks holda `ALTER TABLE` xato berardi.
    - `USING gist` ni yozmasangiz exclusion constraint default access method (btree) bilan yaratilishga uriniladi va `&&` uchun xato chiqadi.
  checklist:
    - "no_overlap nomli cheklov mavjud va turi exclusion (x)"
    - "cheklov GiST indeksi bilan ishlaydi"
    - "ta'rifda room WITH = va during WITH &&"
    - "kesishuvchi bandlik rad etiladi"
    - "qo'shni va boshqa xonadagi bandlik qabul qilinadi"
---

## Muammo

Xonalarni band qilish servisida ikki xil muammo bor. Birinchisi korrektlik: ikki foydalanuvchi bir vaqtda bir xonaga so'rov yuborsa, ilovadagi `SELECT` bilan tekshirib keyin `INSERT` qilish poyga holatiga (race condition) olib keladi va kesishuvchi bandliklar bazaga tushadi. UNIQUE cheklov bu yerda yordam bermaydi: u "teng" qiymatni topadi, "kesishuvchi" oraliqni emas. Ikkinchisi tezlik: xaritada "menga eng yaqin 5 ta nuqta" yoki "bu to'rtburchak ichidagi nuqtalar" so'rovlari B-tree bilan yaxshi ishlamaydi, chunki ikki o'lchamli koordinata bitta tartibga tushmaydi.

Ikkala holatda ham so'rov "kichik", "katta", "teng" emas, "kesishadi", "ichida", "yaqin" kabi geometrik yoki to'plam munosabatlariga asoslangan. PostgreSQL buning uchun ikkita umumiy daraxt tuzilmasi beradi: GiST va SP-GiST. Bu dars ularning qanday ishlashini va qaysi birini qachon tanlashni ko'rsatadi. Boshqa indeks turlari bilan taqqoslash uchun GIN 44-darsda, B-tree 37-darsda.

## Asosiy g'oya

### GiST: umumiy qidiruv daraxti

GiST Generalized Search Tree: muvozanatli, daraxtsimon access method bo'lib, har xil indekslash sxemalari uchun shablon vazifasini bajaradi. Muvozanatli (balanced) degani barcha barglar bir xil chuqurlikda. Har ichki yozuvda (predikat, bola sahifa ko'rsatkichi) bor. Predikat bola shoxdagi barcha qiymatlarni qamrab oladi: nuqtalar uchun bu bounding box, oraliqlar uchun birlashgan oraliq. Qidiruvda `consistent` funksiyasi har predikat uchun "bu shoxda mos qiymat bo'lishi mumkinmi?" deb so'raydi va faqat "ha" deganlariga tushadi.

Muhim tafovut: B-tree'da bolalarning oraliqlari kesishmaydi, shuning uchun qidiruv bitta yo'ldan boradi. GiST'da bolalar predikatlari kesishishi mumkin, shuning uchun so'rov bir necha shoxga tushishi mumkin. Qidiruv tezligi predikatlar qanchalik kam kesishishiga bog'liq, bu esa ikki funksiyaga: `penalty` (yangi qiymatni qaysi shoxga qo'shish eng arzon) va `picksplit` (sahifa to'lganda qiymatlarni qanday ikkiga bo'lish). Opclass muallifi shularni yozadi, GiST yadrosi esa parallellik, WAL va daraxtni boshqaradi.

```mermaid
flowchart TD
    R["root: 3 ta box, kesishadi"] --> A["bola A: box 1"]
    R --> B["bola B: box 2"]
    R --> C["bola C: box 3"]
    A --> A1["barg: nuqtalar"]
    B --> B1["barg: nuqtalar"]
    C --> C1["barg: nuqtalar"]
```

GiST xossalari (`gisthandler` bo'yicha): bitta indeksda bir nechta ustun (`amcanmulticol`) va `INCLUDE` mumkin, NULL qidiriladi, ordering operatorlar qo'llanadi (`amcanorderbyop`, KNN), faqat ba'zi opclass'lar index-only scan beradi (`fetch` metodi bo'lsa), UNIQUE yo'q, parallel build yo'q. Core opclass'lari: `box_ops`, `circle_ops`, `point_ops`, `poly_ops` (geometriya), `range_ops` va `multirange_ops` (oraliqlar), `inet_ops`. `btree_gist`, `pg_trgm` va `ltree` kabi extension'lar o'zlarinikini qo'shadi.

### Exclusion constraint

`UNIQUE` "bu qiymatlar teng bo'lgan ikki qator bo'lmasin" degani. Exclusion constraint buni umumlashtiradi: berilgan operatorlar bo'yicha hammasi bir vaqtda to'g'ri keladigan ikki qator bo'lmasin. `EXCLUDE USING gist (room WITH =, during WITH &&)`: bir xil xona va kesishuvchi vaqt yo'q. Cheklov indeks orqali tekshiriladi: yangi qator uchun indeksdan ziddiyatli qator qidiriladi, topilsa `INSERT` rad etiladi. Shuning uchun u poyga holatiga chidamli (parallel tranzaksiyalarni indeks ko'radi). Operator indeks access method'i uchun opclass'da bo'lishi shart: `room` (integer) va `=` GiST'da `btree_gist` bilan ishlaydi. PostgreSQL'da `UNIQUE (emp, during WITHOUT OVERLAPS)` shu mexanizmning qisqa yozuvi: u `EXCLUDE USING GIST (emp WITH =, during WITH &&)` kabi ishlaydi.

### SP-GiST: fazoni bo'laklash

SP-GiST space-partitioned GiST: daraxt fazoni har bosqichda kesishmaydigan, teng bo'lishi shart bo'lmagan bo'laklarga ajratadi. Shunday ishlaydigan klassik tuzilmalar: quad-tree (tekislikni to'rt choraklarga), k-d tree (koordinatalar bo'yicha navbat bilan ikkiga), radix tree (trie, matn prefiksi bo'yicha). Daraxt muvozanatsiz: ma'lumot zich joyda chuqurroq. Bo'laklar kesishmagani uchun nuqta qidirish bitta yo'ldan boradi, bu GiST'dagi bir necha shoxga tushish muammosini yo'qotadi. Ammo bu faqat ma'lumot tabiiy bo'linadigan bo'lsa yaxshi.

Core opclass'lari: `quad_point_ops`, `kd_point_ops`, `box_ops`, `poly_ops`, `range_ops`, `inet_ops`, `text_ops`. `text_ops` radix tree: `=`, `<`, `<=`, `>`, `>=`, prefiks operatori `^@` va `~<~` oilasini qo'llaydi. SP-GiST ham ordering operatorlarni qo'llaydi va `INCLUDE` mumkin, lekin ko'p ustunli indeks yo'q (`amcanmulticol` = false), UNIQUE ham yo'q.

## Chuqurroq: qurish, lossy va chegaralar

### GiST qurilishi

Indeksni yozuvlarni birma-bir qo'shib qurish katta jadvalda tasodifiy I/O ko'p talab qiladi. PostgreSQL ikki muqobil usul beradi. Opclass `sortsupport` bersa, indeks sorted usulida quriladi: nuqtalar tartiblanib, daraxt pastdan yuqoriga yig'iladi. Bu odatda eng yaxshi usul va default. Aks holda indeks yozuvlarni birma-bir qo'shadi va hajmi `effective_cache_size` ga yetganda buffered rejimga o'tadi. Buni `CREATE INDEX ... WITH (buffering = on | off | auto)` bilan boshqarish mumkin. Buffered usul penalty funksiyasini ko'proq chaqiradi va vaqtinchalik disk talab qiladi.

### Lossy va recheck

`consistent` funksiyasi natija bilan birga `recheck` bayrog'ini qaytaradi. Agar `true` bo'lsa, indeks nomzod qatorni topgan va shartning aniq tekshiruvi heap'da qayta o'tkaziladi. Bunday opclass'lar lossy. EXPLAIN'da bu `Recheck Cond` bilan ko'rinadi. Aniq opclass'lar esa tekshiruvni indeksning o'zida bajaradi.

### SP-GiST cheklovlari

SP-GiST'da har leaf va inner tuple bitta sahifaga (default 8 kB) sig'ishi shart. O'zgaruvchan uzunlikdagi uzun qiymatlarni faqat radix tree kabi usullar indekslay oladi: har daraja qisqa prefiks saqlaydi, oxirgi daraja qisqa suffiks. Bundan tashqari bitta tugunning barcha leaf tuple'lari bitta sahifada bo'lishi kerak; to'lsa split qilinadi. Opclass `longValuesOK` bayrog'i bilan shunday uzun qiymatlarga tayyorligini bildiradi; tayyor bo'lmagan opclass sahifaga sig'maydigan qiymatni rad etadi.

### PostgreSQL 19 dagi o'zgarish: inet va cidr

Release notes'ga ko'ra, PostgreSQL 19 da `inet` va `cidr` tiplari uchun default GiST opclass `btree_gist` extension'idan core GiST'ga o'tkazildi: `btree_gist` ning bu tiplar uchun opclass'lari ba'zi kerakli qatorlarni tashlab yuborishi mumkin edi. `pg_upgrade` bunday indekslari bor klasterni ko'tarishga ruxsat bermaydi. Core `inet_ops` GiST va SP-GiST (hamda B-tree va hash) uchun default.

## Misol: laboratoriyada GiST va SP-GiST

Avval exclusion constraint. Xonalar bandligi jadvali; to'rtta `INSERT` dan bittasi kesishadi.

```pg run
create extension btree_gist;
create table bookings (
  id int generated always as identity primary key,
  room int not null,
  during tstzrange not null,
  constraint no_double_booking exclude using gist (room with =, during with &&)
);
insert into bookings (room, during) values (1, '[2026-03-01 10:00+00, 2026-03-01 12:00+00)');
insert into bookings (room, during) values (1, '[2026-03-01 12:00+00, 2026-03-01 13:00+00)');
insert into bookings (room, during) values (2, '[2026-03-01 11:00+00, 2026-03-01 12:30+00)');
insert into bookings (room, during) values (1, '[2026-03-01 11:30+00, 2026-03-01 12:30+00)');

select room, during from bookings order by id;

select c.conname, a.amname, pg_get_constraintdef(c.oid) as definition
from pg_constraint c
join pg_class i on i.oid = c.conindid
join pg_am a on a.oid = i.relam
where c.conname = 'no_double_booking';

create table shifts (emp int, during daterange, primary key (emp, during without overlaps));
insert into shifts values (1, '[2026-01-01,2026-02-01)');
insert into shifts values (1, '[2026-01-15,2026-03-01)');
insert into shifts values (1, '[2026-02-01,2026-03-01)');
select * from shifts order by during;
```

```text
ERROR: conflicting key value violates exclusion constraint "no_double_booking"
DETAIL: Key (room, during)=(1, ["2026-03-01 11:30:00+00","2026-03-01 12:30:00+00")) conflicts with existing key (room, during)=(1, ["2026-03-01 10:00:00+00","2026-03-01 12:00:00+00")).

 room | during
------+-----------------------------------------------------
 1    | ["2026-03-01 10:00:00+00","2026-03-01 12:00:00+00")
 1    | ["2026-03-01 12:00:00+00","2026-03-01 13:00:00+00")
 2    | ["2026-03-01 11:00:00+00","2026-03-01 12:30:00+00")
(3 rows)

 conname           | amname | definition
-------------------+--------+--------------------------------------------------
 no_double_booking | gist   | EXCLUDE USING gist (room WITH =, during WITH &&)
(1 row)

ERROR: conflicting key value violates exclusion constraint "shifts_pkey"
DETAIL: Key (emp, during)=(1, [2026-01-15,2026-03-01)) conflicts with existing key (emp, during)=(1, [2026-01-01,2026-02-01)).

 emp | during
-----+-------------------------
 1   | [2026-01-01,2026-02-01)
 1   | [2026-02-01,2026-03-01)
(2 rows)
```

Ikkinchi `INSERT` (13:00 gacha) birinchisi tugagan joydan boshlangani uchun o'tadi: oraliqlar `[)` ko'rinishida, yuqori chegara kirmaydi. Boshqa xonadagi qator ham o'tadi. To'rtinchi qator 1-xonada birinchisi bilan kesishadi va `violates exclusion constraint` xatosi chiqadi: `DETAIL` qatorida ikkala qator ko'rinadi. Cheklov GiST indeksi orqali ishlaydi (`amname` = gist). `shifts` jadvalida `PRIMARY KEY (emp, during WITHOUT OVERLAPS)` xuddi shunday: kesishuvchi smena xato bilan rad etiladi, qo'shni smena o'tadi.

Endi nuqtalar. 50 000 ta nuqta; eng yaqin 5 tasini va to'rtburchak ichidagilarni qidiramiz. Avval so'rovni bir marta bajarib kesh isitiladi (`DO` blok, natija chiqmaydi), keyin `EXPLAIN` o'lchaydi.

```pg run
create extension pageinspect;
create table places as
select i as id, point((i::bigint * 7919) % 10007, (i::bigint * 104729) % 10009) as loc
from generate_series(1, 50000) i;
create index places_loc on places using gist (loc);
vacuum analyze places;
do $$ begin perform id from places order by loc <-> point(5000, 5000) limit 5; end $$;

explain (analyze, buffers, costs off, timing off, summary off)
select id from places order by loc <-> point(5000, 5000) limit 5;

select id, loc, round((loc <-> point(5000, 5000))::numeric, 2) as dist
from places order by loc <-> point(5000, 5000) limit 5;

explain (analyze, buffers, costs off, timing off, summary off)
select id from places where loc <@ box(point(1000, 1000), point(1100, 1100));

select (gist_page_opaque_info(get_raw_page('places_loc', 0))).flags as root_flags;
select itemoffset, keys from gist_page_items(get_raw_page('places_loc', 0), 'places_loc');

drop index places_loc;
explain (analyze, buffers, costs off, timing off, summary off)
select id from places order by loc <-> point(5000, 5000) limit 5;
```

```text
Limit (actual rows=5.00 loops=1)
  Buffers: shared hit=8
  ->  Index Scan using places_loc on places (actual rows=5.00 loops=1)
        Order By: (loc <-> '(5000,5000)'::point)
        Index Searches: 1
        Buffers: shared hit=8

 id    | loc         | dist
-------+-------------+-------
 23400 | (4981,4995) | 19.65
 43021 | (4991,4968) | 33.24
 49908 | (4994,5033) | 33.54
 3779  | (4971,5022) | 36.40
 22729 | (5049,5025) | 55.01
(5 rows)

Bitmap Heap Scan on places (actual rows=4.00 loops=1)
  Recheck Cond: (loc <@ '(1100,1100),(1000,1000)'::box)
  Heap Blocks: exact=4
  Buffers: shared hit=6 read=3
  ->  Bitmap Index Scan on places_loc (actual rows=4.00 loops=1)
        Index Cond: (loc <@ '(1100,1100),(1000,1000)'::box)
        Index Searches: 1
        Buffers: shared hit=2 read=3
Planning:
  Buffers: shared hit=3

 root_flags
------------
 {}
(1 row)

 itemoffset | keys
------------+---------------------------------
 1          | (loc)=("(7145,8182),(0,0)")
 2          | (loc)=("(10006,7163),(6307,0)")
 3          | (loc)=("(9982,10008),(4,6707)")
(3 rows)

Limit (actual rows=5.00 loops=1)
  Buffers: shared hit=320
  ->  Sort (actual rows=5.00 loops=1)
        Sort Key: ((loc <-> '(5000,5000)'::point))
        Sort Method: top-N heapsort  Memory: 25kB
        Buffers: shared hit=320
        ->  Seq Scan on places (actual rows=50000.00 loops=1)
              Buffers: shared hit=320
Planning:
  Buffers: shared hit=6
```

Birinchi reja: `Index Scan using places_loc` va `Order By: (loc <-> ...)`. `<->` ordering operatori: indeks nuqtalarni masofa o'sish tartibida beradi va `LIMIT 5` beshtadan keyin to'xtaydi: jami 8 buffer. Natija jadvalida masofa 19,65 dan o'sib boradi. `<@` qidiruvi `Bitmap Index Scan` va 4 ta qatorni topadi. Pastda root sahifa: bayroqlar bo'sh (barg emas) va uchta kirish bor, ularning `keys` ustunida box'lar: `(7145,8182),(0,0)`, `(10006,7163),(6307,0)` va `(9982,10008),(4,6707)`. Ular kesishadi: masalan 6307..7145 oralig'i birinchi va ikkinchi box'ga tegishli, shuning uchun bu hududdagi nuqta qidirilganda ikkala shoxga tushiladi. Oxirgi reja indekssiz: barcha 50 000 nuqta o'qiladi va saralanadi (`Seq Scan` + `Sort`, `top-N heapsort`), buffer soni yuzlab.

SP-GiST va matn prefiksi. 50 000 ta yo'l (URL path) bo'yicha `text_pattern_ops` B-tree (49-darsda) va SP-GiST hajmini solishtiramiz.

```pg run
create table urls as
select i as id,
       '/api/v' || (1 + i % 3) || '/' || (array['users', 'orders', 'payments', 'reports', 'sessions'])[1 + i % 5] || '/' || md5(i::text) as path
from generate_series(1, 50000) i;
create index urls_btree on urls (path text_pattern_ops);
create index urls_spg on urls using spgist (path);
vacuum analyze urls;

select relname, pg_relation_size(oid) as bytes
from pg_class where relname in ('urls', 'urls_btree', 'urls_spg') order by relname;

drop index urls_btree;
explain (analyze, buffers, costs off, timing off, summary off)
select id from urls where path ^@ '/api/v2/orders/a';
explain (costs off) select id from urls where path like '/api/v2/orders/a%';
explain (costs off) select id from urls where path = '/api/v2/orders/abc';
explain (costs off) select id from urls where path like '%abc';
```

```text
 relname    | bytes
------------+---------
 urls       | 4227072
 urls_btree | 3710976
 urls_spg   | 3096576
(3 rows)

Bitmap Heap Scan on urls (actual rows=232.00 loops=1)
  Recheck Cond: (path ^@ '/api/v2/orders/a'::text)
  Heap Blocks: exact=190
  Buffers: shared hit=202
  ->  Bitmap Index Scan on urls_spg (actual rows=232.00 loops=1)
        Index Cond: (path ^@ '/api/v2/orders/a'::text)
        Index Searches: 1
        Buffers: shared hit=12
Planning:
  Buffers: shared hit=17 read=1

Bitmap Heap Scan on urls
  Filter: (path ~~ '/api/v2/orders/a%'::text)
  ->  Bitmap Index Scan on urls_spg
        Index Cond: (path ^@ '/api/v2/orders/a'::text)

Index Scan using urls_spg on urls
  Index Cond: (path = '/api/v2/orders/abc'::text)

Seq Scan on urls
  Filter: (path ~~ '%abc'::text)
```

SP-GiST indeksi 3,1 MB, B-tree 3,7 MB: radix tree umumiy prefikslarni (`/api/v2/orders/`) bir marta saqlaydi. `^@` (starts with) bitmap scan bilan 232 qatorni topadi. `LIKE '/api/v2/orders/a%'` planner tomonidan o'sha prefiks shartiga aylantiriladi (`Index Cond: (path ^@ ...)`), tenglik oddiy `Index Scan`. Suffiks bo'yicha `LIKE '%abc'` esa `Seq Scan`: radix tree prefiks bo'yicha bo'linadi.

PostgreSQL 19 va `inet`: `btree_gist` o'rnatilmasdan GiST indeksi yaratiladi.

```pg run
create table nets as
select i as id, ('10.' || (i % 200) || '.' || (i % 250) || '.' || (i % 255))::inet as ip
from generate_series(1, 20000) i;

select am.amname, o.opcname, o.opcdefault
from pg_opclass o
join pg_am am on am.oid = o.opcmethod
join pg_type t on t.oid = o.opcintype
where t.typname = 'inet' and am.amname in ('gist', 'spgist')
order by am.amname;

create index nets_gist on nets using gist (ip);
select o.opcname from pg_index i join pg_opclass o on o.oid = i.indclass[0] where i.indexrelid = 'nets_gist'::regclass;
vacuum analyze nets;
explain (costs off) select id from nets where ip <<= '10.5.0.0/16';
```

```text
 amname | opcname  | opcdefault
--------+----------+------------
 gist   | inet_ops | t
 spgist | inet_ops | t
(2 rows)

 opcname
----------
 inet_ops
(1 row)

Bitmap Heap Scan on nets
  Recheck Cond: (ip <<= '10.5.0.0/16'::inet)
  ->  Bitmap Index Scan on nets_gist
        Index Cond: (ip <<= '10.5.0.0/16'::inet)
```

Core'da `inet_ops` GiST va SP-GiST uchun default (`opcdefault` = t). Indeks shu opclass bilan yaratiladi va "ichida" (`<<=`) so'rovi `Bitmap Index Scan` bilan ishlaydi. 

### Mashq: xonalar uchun exclusion constraint

`reservations` jadvalida kesishuvchi bandliklarni taqiqlovchi cheklov yo'q. Uni qo'shing.

```pg run
create extension btree_gist;

create table reservations (
  id int generated always as identity primary key,
  room int not null,
  during tstzrange not null
);

insert into reservations (room, during) values
  (1, '[2026-03-01 10:00+00, 2026-03-01 12:00+00)'),
  (1, '[2026-03-01 14:00+00, 2026-03-01 15:00+00)'),
  (2, '[2026-03-01 10:00+00, 2026-03-01 11:00+00)');

-- Shu yerdan pastga yozing: no_overlap cheklovi.

select conname, contype from pg_constraint where conrelid = 'reservations'::regclass order by conname;
```

```pg test
create function pg_temp.try_insert(r int, lo timestamptz, hi timestamptz) returns text language plpgsql as $$
begin
  insert into reservations (room, during) values (r, tstzrange(lo, hi, '[)'));
  return 'ok';
exception when exclusion_violation then
  return 'conflict';
end $$;
select 'no_overlap cheklovi mavjud va turi exclusion' as test,
       exists (select 1 from pg_constraint where conname = 'no_overlap' and contype = 'x' and conrelid = 'reservations'::regclass) as ok;
select 'cheklov GiST indeksi bilan ishlaydi' as test,
       coalesce((select a.amname = 'gist' from pg_constraint c join pg_class i on i.oid = c.conindid join pg_am a on a.oid = i.relam
                 where c.conname = 'no_overlap'), false) as ok;
select 'ta''rifda room WITH = va during WITH &&' as test,
       coalesce((select pg_get_constraintdef(oid) like '%room WITH =%' and pg_get_constraintdef(oid) like '%during WITH &&%'
                 from pg_constraint where conname = 'no_overlap'), false) as ok;
select 'kesishuvchi bandlik rad etiladi' as test,
       pg_temp.try_insert(1, '2026-03-01 11:00+00', '2026-03-01 13:00+00') = 'conflict' as ok;
select 'qo''shni bandlik qabul qilinadi' as test,
       pg_temp.try_insert(1, '2026-03-01 12:00+00', '2026-03-01 13:00+00') = 'ok' as ok;
select 'boshqa xonada bir vaqtli bandlik qabul qilinadi' as test,
       pg_temp.try_insert(3, '2026-03-01 10:00+00', '2026-03-01 12:00+00') = 'ok' as ok;
```

## Qachon qo'llamaslik kerak

- Oddiy skalyar ustun bo'yicha tenglik yoki tartib kerak bo'lsa: B-tree kichikroq va tezroq. GiST'ga `btree_gist` orqali integer qo'yish faqat exclusion constraint yoki ko'p ustunli aralash indeks uchun asosli, boshqa hollarda B-tree afzal.
- UNIQUE kerak bo'lsa. GiST va SP-GiST unique indeks yaratmaydi: kesishmaslikni exclusion constraint bilan, teng bo'lmaslikni B-tree bilan tekshiring.
- Ma'lumot kuchli kesishsa (juda katta oraliqlar yoki bir-birini qoplaydigan geometriya), GiST predikatlari ham kesishib ketadi va so'rov ko'p shoxga tushadi: indeks tez ishlamaydi. Bunday jadvalda indeksni o'lchang (`EXPLAIN (ANALYZE, BUFFERS)`).
- SP-GiST tabiiy bo'linmaydigan ma'lumotda yoki ko'p ustunli indeks kerak bo'lganda ishlamaydi (ko'p ustun qo'llanmaydi). Juda uzun, bir-biriga o'xshamaydigan matnlar uchun ham ehtiyot bo'ling.
- Matn ichidagi ixtiyoriy qism (`LIKE '%abc%'`) va o'xshashlik qidiruvi GiST/SP-GiST'ning umumiy ishi emas: bu yerda `pg_trgm` (49-darsda).
- Exclusion constraint har yozuvda indeksdan ziddiyat qidiradi, shuning uchun u UNIQUE'dan qimmat. Yozuvi juda ko'p jadvalda uning narxini o'lchang.

Keng tarqalgan noto'g'ri tasavvur: "GiST va SP-GiST bir narsa". Ikkalasi umumiy daraxt shabloni, lekin GiST balanced va predikatlari kesishadi (oraliq, geometriya, ko'p ustun), SP-GiST muvozanatsiz va bo'laklari kesishmaydi (prefiks, quad-tree).

## Production'da

- Exclusion constraint buzilganda xato `23P01` (`exclusion_violation`) kodi bilan keladi: ilovada uni tutib, foydalanuvchiga "xona band" deb ko'rsating, ammo oldindan `SELECT` bilan tekshirib o'tirmang: poyga holati faqat cheklov bilan yopiladi.
- GiST indeks sifati: `pg_relation_size` va `EXPLAIN (ANALYZE, BUFFERS)` dagi `Buffers`. KNN so'rovlarida buffer soni natija sonidan juda oshib ketsa, predikatlar kesishib ketgan. `pageinspect` ning `gist_page_items` bilan root'dagi box'larni ko'rish mumkin.
- Katta jadvalda GiST'ni `CREATE INDEX CONCURRENTLY` bilan yarating (47-darsda). `maintenance_work_mem` va `effective_cache_size` qurish usuliga ta'sir qiladi; `buffering` parametri faqat kerak bo'lsa o'zgartiriladi.
- pg_upgrade 19 ga: `btree_gist` ning `inet`/`cidr` GiST indekslari bo'lsa, ko'tarishdan oldin ularni olib tashlash kerak (release notes).
- Foydalanilmayotgan indekslarni `pg_stat_user_indexes` bilan toping (48-darsda).

## Xulosa

- GiST muvozanatli daraxt: ichki tugunlarda qamrab oluvchi predikat, bolalar predikatlari kesishishi mumkin, shu sababli qidiruv bir necha shoxga tushadi. Oraliq, geometriya, `inet` va KNN (`ORDER BY <->`) uchun.
- Exclusion constraint (`EXCLUDE USING gist`) "kesishmasin" cheklovini poyga holatisiz ta'minlaydi; integer kabi tiplar uchun `btree_gist` kerak; `WITHOUT OVERLAPS` shu mexanizmdan foydalanadi.
- SP-GiST muvozanatsiz, fazoni kesishmaydigan bo'laklarga ajratadi (quad-tree, k-d tree, radix tree): `text_ops` prefiks (`^@`, `LIKE 'abc%'`) va tenglik uchun, ko'p ustun yo'q.
- Ikkalasida ham UNIQUE yo'q, GiST'da `recheck` (lossy) bo'lishi mumkin, SP-GiST'da tuple sahifaga sig'ishi shart.
- PostgreSQL 19 da `inet`/`cidr` uchun default GiST opclass core'ga o'tdi; `btree_gist` ning eski opclass'lari xavfli.
