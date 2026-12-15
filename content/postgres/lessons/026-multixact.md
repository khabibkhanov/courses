---
n: 26
slug: multixact
title: "MultiXact: bir qatorni bir necha tranzaksiya qulflaganda"
summary: "Tuple sarlavhasida xmax uchun faqat bitta joy bor. Bir qatorni bir nechta tranzaksiya qulflasa (FOR SHARE, tashqi kalit tekshiruvi, savepoint), xmax'ga MultiXactId yoziladi va a'zolar ro'yxati pg_multixact'dagi offsets va members SLRU'larida saqlanadi. To'rt qulf darajasi, infomask bitlari, MultiXact ichida update, SLRU raqobati, VACUUM bilan freeze va PG19'dagi pg_get_multixact_stats()."
duration: 60
sources:
  - id: src-multixact
    note: "multixact.c va multixact_internal.h: offsets va members SLRU, a'zolar 4 ta xid + 4 bayt bayroq guruhlarida (20 bayt, sahifada 409 guruh), backend-lokal MXactCache (256 yozuv, bitta tranzaksiya davomida), old multixact'larni VACUUM tozalashi va truncate; PG19 release notes: pg_get_multixact_stats() va 64-bitli member offset'lar"
  - id: src-tuplock
    note: "heap/README.tuplock: to'rt qulf darajasi va conflict jadvali, bitta locker xid'ni xmax'ga yozish, bir nechta locker bo'lsa MultiXactId, MultiXact ichida update bo'lishi mumkinligi, qulflar subtransaction'ga bog'liqligi, infomask bitlari (HEAP_XMAX_IS_MULTI, HEAP_XMAX_LOCK_ONLY va boshqalar), relminmxid va datminmxid"
  - id: rogov
    note: "Kitobning qator qulflari va multixact'lar haqidagi qismi (PostgreSQL 14 bo'yicha) fon sifatida; bit qiymatlari, SLRU hajmlari va GUC default'lari PG19 manbasi va hujjati bilan qayta tekshirilgan"
quiz:
  - q: "Tuple sarlavhasida nega MultiXactId kerak bo'ladi?"
    options:
      - "Chunki xid 32-bitli va tez tugaydi, MultiXactId esa 64-bitli xid o'rnini bosadi"
      - "Chunki ikkita tranzaksiya bir vaqtda UPDATE qila oladi va ikkala natijani saqlash kerak"
      - "Chunki xmax uchun sarlavhada faqat bitta xid joyi bor, bir nechta tranzaksiya qatorni qulflasa, xmax'ga bitta MultiXactId yoziladi va a'zolar ro'yxati pg_multixact'da saqlanadi"
      - "Chunki har SELECT FOR UPDATE yangi MultiXactId yaratadi"
    answer: 2
    explain: "README.tuplock: sarlavhada faqat bitta xid va kam sonli infomask bit uchun joy bor. Ikkinchi locker kelganda birinchisining xid'i yangi MultiXactId bilan almashtiriladi; MultiXact xid'lar massivi va har biri uchun qulf kuchi bayrog'idan iborat. Bitta locker bo'lsa, MultiXact yaratilmaydi."
  - q: "A tranzaksiya qatorni FOR KEY SHARE bilan qulfladi (masalan, child'ga INSERT qilganda tashqi kalit tekshiruvi). B tranzaksiya shu parent qatorini kalit ustunlariga tegmasdan UPDATE qilmoqchi. Nima bo'ladi?"
    options:
      - "B A tugaguncha kutadi, chunki UPDATE har qanday qulf bilan to'qnashadi"
      - "B kutmaydi: kalit ustunlarsiz UPDATE FOR NO KEY UPDATE oladi, u FOR KEY SHARE bilan to'qnashmaydi; xmax'da ikkalasini saqlash uchun MultiXact paydo bo'ladi"
      - "B deadlock oladi"
      - "B xato oladi: 'could not serialize access'"
    answer: 1
    explain: "Conflict jadvalida FOR KEY SHARE faqat FOR UPDATE bilan to'qnashadi. Kalitga tegmaydigan UPDATE esa FOR NO KEY UPDATE oladi. Shuning uchun ikkalasi birga yashaydi va ikki a'zoli MultiXact hosil bo'ladi. Laboratoriyada savepoint orqali shu holat (keysh va nokeyupd a'zolar) ko'rsatilgan."
  - q: "Quyidagilardan qaysi biri xmax'da MultiXactId turganini ko'rsatadi?"
    options:
      - "t_infomask'da HEAP_XMAX_LOCK_ONLY biti (0x0080) yoqilgan"
      - "t_xmax qiymati 2 dan kichik"
      - "t_infomask2'da HEAP_KEYS_UPDATED biti (0x2000) yoqilgan"
      - "t_infomask'da HEAP_XMAX_IS_MULTI biti (0x1000) yoqilgan"
    answer: 3
    explain: "HEAP_XMAX_IS_MULTI aynan 'xmax MultiXactId' degani. LOCK_ONLY bitta locker xid bo'lganda ham yoqiladi (laboratoriyada FOR SHARE xid bilan va LOCK_ONLY bilan ko'rindi). KEYS_UPDATED esa kalitni o'zgartiruvchi update/delete belgisi. t_xmax qiymati kichik bo'lishi mumkin, lekin bu ishonchli belgi emas: bayroqni o'qing."
  - q: "MultiXact a'zolari ro'yxati va MultiXactId'ning a'zolarga ko'rsatkichi qayerda saqlanadi?"
    options:
      - "pg_multixact/offsets (MultiXactId uchun a'zolar boshlanishining offset'i) va pg_multixact/members (a'zolarning o'zi) SLRU'larida, ya'ni diskda va shared memory'dagi buferlarda"
      - "Heap sahifasining special area'sida"
      - "Faqat shared memory'da, crash'da yo'qoladi"
      - "pg_xact ichida, har MultiXactId uchun alohida bit sifatida"
    answer: 0
    explain: "multixact.c: ikkita SLRU. Offsets MultiXactId bo'yicha indekslanadi va a'zolar boshlanadigan joyni beradi; members xid va qulf kuchini saqlaydi. MultiXact ichida update bo'lishi mumkin, shuning uchun ular crash'dan keyin ham saqlanadi (README.tuplock), pg_xact'ga bog'liq emas."
  - q: "Production'da pg_stat_activity'da juda ko'p backend LWLock:MultiXactMemberSLRU yoki MultiXactOffsetSLRU kutishida turibdi. Eng ehtimoliy sabab va birinchi chora?"
    options:
      - "Disk sekin: shared_buffers'ni oshirish kerak"
      - "Autovacuum o'chirilgan: uni yoqish yetarli"
      - "Bir xil qatorlarga ko'p tranzaksiya qulf qo'yyapti (FOR SHARE, tashqi kalit tekshiruvi, savepoint'li kod), MultiXact SLRU'lariga o'qish-yozish ko'paygan. Birinchi chora: qulf naqshini kamaytirish (kodni o'zgartirish, tranzaksiyani qisqartirish); buferlarni oshirish faqat yordamchi"
      - "pg_xact to'lgan: transaction_buffers'ni oshirish kerak"
    answer: 2
    explain: "Bu wait event'lar aynan MultiXact SLRU'lariga kirish raqobatini bildiradi (multixact_offset_buffers=16 va multixact_member_buffers=32 default). Buferni oshirish raqobatni yumshatishi mumkin, lekin sabab qulf naqshida: bir qatorga ko'p locker. Autovacuum alohida masala (eski MultiXact'larni tozalaydi), u raqobatni tuzatmaydi."
  - q: "Jadvalda relminmxid yoshi autovacuum_multixact_freeze_max_age (default 400 million) dan oshdi. Nima sodir bo'ladi?"
    options:
      - "Autovacuum o'chirilgan bo'lsa ham jadval uchun aggressive vacuum ishga tushadi; u eski MultiXact'larni freeze qiladi va relminmxid'ni oldinga suradi"
      - "Hech narsa, chunki MultiXact yoshi faqat ma'lumot uchun"
      - "Server darhol to'xtaydi"
      - "Jadval faqat o'qish rejimiga o'tadi"
    answer: 0
    explain: "maintenance.sgml: multixact-age shu chegaradan oshgan jadval uchun autovacuum o'chiq bo'lsa ham aggressive scan bo'ladi. VACUUM tuple'larni freeze qilganda eski MultiXact'larni olib tashlaydi (yoki oddiy xid bilan almashtiradi) va relminmxid ni suradi; keyin checkpoint eski pg_multixact segmentlarini o'chiradi. To'xtash esa MultiXact tugashiga juda yaqin qolganda (3 million qolganda rad etish)."
  - q: "PostgreSQL 19'da MultiXact faolligini kuzatish uchun nima qo'shildi?"
    options:
      - "pg_stat_multixact view"
      - "pg_multixact_dump() jadval-funksiyasi"
      - "mxid_age() funksiyasi, u PG19'da birinchi marta paydo bo'ldi"
      - "pg_get_multixact_stats() funksiyasi: ishlatilgan MultiXact'lar soni, a'zolar soni, members hajmi va eng eski MultiXact'ni qaytaradi"
    answer: 3
    explain: "Release notes: pg_get_multixact_stats() qo'shildi (laboratoriyada num_mxids, num_members, members_size, oldest_multixact ustunlari ko'rinadi). mxid_age() esa PG19'dan oldin ham bor edi. Shuningdek PG19'da member offset'lar 64-bitli bo'ldi va wraparound ogohlantirishi 40 milliondan 100 millionga ko'tarildi."
task:
  title: "Savepoint bilan MultiXact hosil qilish"
  prompt: |
    `inv` jadvalining 1-qatorini bitta tranzaksiyada avval `FOR SHARE`, keyin `FOR NO KEY UPDATE` bilan qulflaydigan skript berilgan. Starter'da ikkala qulf bitta subtransaction'da olinadi, shuning uchun xmax'da oddiy xid qoladi va MultiXact hosil bo'lmaydi.

    Skriptni o'zgartiring: ikkinchi qulfdan oldin `savepoint s1;` qo'ying (qulflar subtransaction'ga bog'lanadi, README.tuplock). Natijada 1-qatorning xmax'i MultiXactId bo'lishi, `HEAP_XMAX_IS_MULTI` va `HEAP_XMAX_LOCK_ONLY` bitlari yoqilishi va `pg_get_multixact_members` ikkita a'zo (`sh` va `fornokeyupd`) qaytarishi kerak. Qatorni UPDATE qilmang va tranzaksiyani `commit` bilan tugating.
  lang: sql
  starter: |
    create extension pageinspect;
    create table inv (id int primary key, qty int not null);
    insert into inv values (1, 10), (2, 20);

    begin;
    select * from inv where id = 1 for share;
    select * from inv where id = 1 for no key update;
    commit;
  solution: |
    create extension pageinspect;
    create table inv (id int primary key, qty int not null);
    insert into inv values (1, 10), (2, 20);

    begin;
    select * from inv where id = 1 for share;
    savepoint s1;
    select * from inv where id = 1 for no key update;
    commit;
  solutionNotes: |
    - Bitta tranzaksiya ichida (savepoint'siz) ikkinchi qulf birinchisini almashtiradi: laboratoriyada `xmax` o'sha tranzaksiyaning xid'i bo'lib qoldi va infomask `SHARE` o'rniga faqat `EXCL_LOCK` va `LOCK_ONLY` ni ko'rsatdi. MultiXact yaratishga sabab yo'q, chunki locker bitta.
    - `SAVEPOINT` ikkinchi qulfni boshqa subtransaction'ga bog'laydi. Endi xmax'da ikki xid kerak (ota xid `sh` bilan, subxid `fornokeyupd` bilan), shuning uchun MultiXactId yoziladi va `HEAP_XMAX_IS_MULTI` yoqiladi.
    - `HEAP_XMAX_LOCK_ONLY` yoqiq qoladi: a'zolar orasida update yo'q, faqat qulflar. UPDATE qilinsa, MultiXact ichida updater paydo bo'lardi va bu bit o'chardi.
    - `pg_get_multixact_members` MultiXactId bo'yicha xid va qulf rejimini beradi. Rejim qisqartmalari: `keysh`, `sh`, `fornokeyupd`, `forupd`, `nokeyupd`, `upd`.
    - Savepoint'siz ham MultiXact paydo bo'ladi, agar ikkinchi locker boshqa sessiya bo'lsa; laboratoriyada bitta sessiya bor, shuning uchun savepoint ikkinchi 'locker'ning o'rnini bosdi.
  checklist:
    - "1-qatorning xmax'ida HEAP_XMAX_IS_MULTI yoqilgan"
    - "HEAP_XMAX_LOCK_ONLY yoqiq (a'zolar orasida update yo'q)"
    - "MultiXact'da ikki a'zo: sh va fornokeyupd"
    - "Qator o'zgarmagan, tranzaksiya commit bilan tugagan"
---

## Muammo

Internet-do'konda `orders` jadvali `customers` ga tashqi kalit bilan bog'langan. Tadbirli aksiya kunida minglab buyurtma bir nechta katta mijozlar nomidan keladi. Har yangi `orders` qatori `customers` dagi qatorni `FOR KEY SHARE` bilan qulflaydi (bu tashqi kalit tekshiruvi). Shu orada boshqa tranzaksiyalar o'sha mijoz qatorini yangilaydi: oxirgi buyurtma sanasi, bonus balansi. Hech qaysi `UPDATE` kalitga tegmaydi, hech kim hech kimni kutmayapti, lekin server sekinlashadi. `pg_stat_activity` da `LWLock: MultiXactMemberSLRU` ko'payadi, `pg_multixact` papkasi o'sadi, bir necha kundan keyin autovacuum "multixact wraparound" sababli aggressive rejimda ishlay boshlaydi.

Nima bo'ldi? Tuple sarlavhasida `xmax` uchun bitta joy bor, qatorni esa bir vaqtda ko'p tranzaksiya qulflab turibdi. PostgreSQL bu muammoni MultiXact bilan hal qiladi. Bu mexanizm ko'rinmaydi, shuning uchun uni bilmagan odam "nega bu qator sekin" degan savolga javob topa olmaydi. Bu darsda qator qulflarining to'rt darajasini, MultiXact'ning tuple ichida va diskda qanday ko'rinishini, nima uchun ular tozalanishi kerakligini va qanday kuzatishni ko'rasiz. Wraparound va freeze'ning umumiy mexanizmi 27-darsda; qator qulflarining foydalanuvchi tarafi (qaysi buyruq qanday qulf oladi) 66-darsda batafsil, wait event'lar 69-darsda.

## Asosiy g'oya

### Qator qulfining to'rt darajasi

Qator qulfi tuple'ning o'zida saqlanadi, alohida lock table yozuvi yaratilmaydi (shuning uchun million qatorni qulflash xotirani to'ldirmaydi). Qulf to'rt darajaga bo'linadi:

| Daraja | Kim oladi | Nimani to'sadi |
|---|---|---|
| `FOR KEY SHARE` | tashqi kalit tekshiruvi | qatorni o'chirish va kalit ustunlarini o'zgartirish |
| `FOR SHARE` | `SELECT ... FOR SHARE` | har qanday o'zgartirish |
| `FOR NO KEY UPDATE` | kalit ustunlarga tegmaydigan `UPDATE` | boshqa `FOR SHARE`, `NO KEY UPDATE`, `UPDATE` |
| `FOR UPDATE` | `DELETE`, kalitni o'zgartiradigan `UPDATE` | hamma narsani |

Conflict jadvali (README.tuplock) ixcham: `FOR KEY SHARE` faqat `FOR UPDATE` bilan to'qnashadi; `FOR SHARE` ham `FOR NO KEY UPDATE` va `FOR UPDATE` bilan; `FOR NO KEY UPDATE` o'zi, `FOR SHARE` va `FOR UPDATE` bilan; `FOR UPDATE` hammasi bilan. Aynan shu sabab mijoz qatoriga yangi buyurtma qo'shish (`KEY SHARE`) va mijozning balansini yangilash (`NO KEY UPDATE`) bir-birini kutmaydi. Bu to'rt darajaning hammasi bir tranzaksiyaning o'zida to'qnashmaydi: o'z qulflaringiz sizni kutdirmaydi.

### Bitta locker: xmax xid saqlaydi

Qatorni faqat bitta tranzaksiya qulflasa, hammasi oddiy: uning xid'i `xmax` ga yoziladi va infomask bitlari qulf kuchini aytadi. `xmax` update/delete qilgan tranzaksiyani ham, shunchaki qulflagan tranzaksiyani ham ko'rsatishi mumkin. Ularni `HEAP_XMAX_LOCK_ONLY` biti ajratadi: u yoqilgan bo'lsa, `xmax` faqat locker.

### Ikkinchi locker: MultiXactId

Ikkinchi locker kelganda, agar qulflar to'qnashmasa, tuple sarlavhasida ikkinchi xid uchun joy yo'q. PostgreSQL birinchi locker xid'ini yangi `MultiXactId` bilan almashtiradi va `HEAP_XMAX_IS_MULTI` ni yoqadi. MultiXact ichida xid'lar massivi va har biri uchun bayroq (qulf kuchi, locker yoki updater) bor. Tuple'ning o'zi yagona 32-bitli raqamni ko'taradi, haqiqiy ro'yxat boshqa joyda saqlanadi.

Eski versiyalarda MultiXact har doim "bir nechta shared locker" degani edi. Endi bunday emas: MultiXact ichida update yoki delete qilgan tranzaksiya ham bo'lishi mumkin. Misol: parent qatorini `FOR KEY SHARE` bilan bir tranzaksiya qulflagan, ikkinchisi uni `UPDATE` qiladi. Eski tuple'ning `xmax` ida `MultiXactId` turadi, a'zolari: keysh locker va updater. Yangi tuple versiyasiga esa keysh lock ko'chiriladi.

Yana bir nozik joy: bir tranzaksiyaning o'z qulflari to'qnashmaydi, shuning uchun MultiXact ichida bir tranzaksiyaga tegishli, odatda to'qnashadigan qulflar ham bo'lishi mumkin. Va qulf subtransaction'ga bog'lanadi: savepoint ichida olingan qulf `ROLLBACK TO` bilan bekor bo'ladi, oldingi zaif qulf esa saqlanib qoladi. Aynan shu sabab savepoint (25-dars) bitta sessiyada ham MultiXact yaratadi: ota va bola subtransaction ikki alohida xid, ya'ni ikki a'zo.

### Qaysi buyruq MultiXact yaratadi

- `SELECT ... FOR SHARE` / `FOR KEY SHARE`, bir qatorga bir nechta sessiyadan.
- Tashqi kalit tekshiruvi (`INSERT`/`UPDATE` child'da) parent qatorlarida, ayniqsa bir parent'ga ko'p child yozilsa.
- Bitta tranzaksiya ichida savepoint va qulf kombinatsiyasi (ichma-ich subtransaction'lar).
- Parent qatorini boshqa tranzaksiya ushlab turganda uni yangilash (update + keysh locker).

Hujjat (maintenance.sgml) MultiXact sonidagi keskin o'sishning odatiy sabablarini shunday ro'yxatlaydi: tashqi kalit tekshiruvlari va `UPDATE`, bir vaqtdagi `SELECT FOR SHARE`, savepoint'lar.

## Chuqurroq: infomask, SLRU va tozalash

### Infomask bitlari

`heap_page_items` dan `t_infomask` va `t_infomask2` ni o'qib, qulf holatini aniq ko'rish mumkin. Bu darsda kerak bo'ladigan bitlar:

| Bit | Qiymat | Ma'nosi |
|---|---|---|
| `HEAP_XMAX_KEYSHR_LOCK` | `0x0010` | KEY SHARE qulfi |
| `HEAP_XMAX_EXCL_LOCK` | `0x0040` | eksklyuziv (NO KEY UPDATE yoki UPDATE) |
| `HEAP_XMAX_LOCK_ONLY` | `0x0080` | xmax faqat locker, update/delete emas |
| `HEAP_XMAX_SHR_LOCK` | `0x0050` | ikkalasi birga: SHARE qulfi |
| `HEAP_XMAX_IS_MULTI` | `0x1000` | xmax MultiXactId |
| `HEAP_KEYS_UPDATED` (`t_infomask2`) | `0x2000` | kalitni o'zgartiruvchi update/delete (yoki UPDATE qulfi) |

`FOR SHARE` ikki bit birikmasidir (`KEYSHR` va `EXCL`), shuning uchun `0x0050`. `NO KEY UPDATE` va `UPDATE` ni `HEAP_KEYS_UPDATED` ajratadi. Quyidagi laboratoriyada bitta tranzaksiya to'rtta qatorni to'rt darajada qulflaydi; hamma `xmax` o'sha tranzaksiyaning xid'iga teng, MultiXact yo'q.

```pg run
create extension pageinspect;
create table inv (id int primary key, qty int not null);
insert into inv values (1, 10), (2, 20), (3, 30), (4, 40);
begin;
select id from inv where id = 1 for key share;
select id from inv where id = 2 for share;
select id from inv where id = 3 for no key update;
select id from inv where id = 4 for update;
select lp, t_xmax = pg_current_xact_id()::text::xid as xmax_menman, t_infomask::bit(16) as infomask, t_infomask2 & 8192 <> 0 as keys_updated, (heap_tuple_infomask_flags(t_infomask, t_infomask2)).raw_flags as flags
from heap_page_items(get_raw_page('inv', 0)) order by lp;
rollback;
```

```text
 id
----
 1
(1 row)

 id
----
 2
(1 row)

 id
----
 3
(1 row)

 id
----
 4
(1 row)

 lp | xmax_menman | infomask         | keys_updated | flags
----+-------------+------------------+--------------+-------------------------------------------------------------------------------------
 1  | t           | 0000000110010000 | f            | {HEAP_XMAX_KEYSHR_LOCK,HEAP_XMAX_LOCK_ONLY,HEAP_XMIN_COMMITTED}
 2  | t           | 0000000111010000 | f            | {HEAP_XMAX_KEYSHR_LOCK,HEAP_XMAX_EXCL_LOCK,HEAP_XMAX_LOCK_ONLY,HEAP_XMIN_COMMITTED}
 3  | t           | 0000000111000000 | f            | {HEAP_XMAX_EXCL_LOCK,HEAP_XMAX_LOCK_ONLY,HEAP_XMIN_COMMITTED}
 4  | t           | 0000000111000000 | t            | {HEAP_XMAX_EXCL_LOCK,HEAP_XMAX_LOCK_ONLY,HEAP_XMIN_COMMITTED,HEAP_KEYS_UPDATED}
(4 rows)
```

Natijada `HEAP_XMAX_LOCK_ONLY` hammasida yoqiq, `HEAP_XMAX_IS_MULTI` hech qaysida yo'q. 3-qator (`NO KEY UPDATE`) va 4-qator (`UPDATE`) infomask'da bir xil; ularni faqat `keys_updated` ajratadi.

### Laboratoriyada MultiXact yaratish

Bitta sessiya bilan ham MultiXact hosil qilsa bo'ladi: savepoint'dan keyingi qulf boshqa subtransaction'ga, ya'ni boshqa xid'ga bog'lanadi. Avval `FOR SHARE`, so'ng savepoint, so'ng `FOR NO KEY UPDATE`. Oldin `xmax` oddiy xid, keyin MultiXactId, `pg_get_multixact_members` esa a'zolarni ko'rsatadi.

```pg run
create extension pageinspect;
create table inv (id int primary key, qty int not null);
insert into inv values (1, 10), (2, 20);
begin;
select * from inv where id = 1 for share;
select t_xmin, t_xmax, t_infomask::bit(16), t_infomask2, heap_tuple_infomask_flags(t_infomask, t_infomask2) from heap_page_items(get_raw_page('inv', 0)) where lp = 1;
savepoint s1;
select * from inv where id = 1 for no key update;
select t_xmin, t_xmax, t_infomask::bit(16), t_infomask2, (heap_tuple_infomask_flags(t_infomask, t_infomask2)).* from heap_page_items(get_raw_page('inv', 0)) where lp = 1;
select * from pg_get_multixact_members((select t_xmax from heap_page_items(get_raw_page('inv', 0)) where lp = 1));
select * from pg_get_multixact_stats();
rollback;
select txid_current();
```

```text
 id | qty
----+-----
 1  | 10
(1 row)

 t_xmin | t_xmax | t_infomask       | t_infomask2 | heap_tuple_infomask_flags
--------+--------+------------------+-------------+--------------------------------------------------------------------------------------------------------------
 664    | 665    | 0000000111010000 | 2           | ("{HEAP_XMAX_KEYSHR_LOCK,HEAP_XMAX_EXCL_LOCK,HEAP_XMAX_LOCK_ONLY,HEAP_XMIN_COMMITTED}",{HEAP_XMAX_SHR_LOCK})
(1 row)

 id | qty
----+-----
 1  | 10
(1 row)

 t_xmin | t_xmax | t_infomask       | t_infomask2 | raw_flags                                                                        | combined_flags
--------+--------+------------------+-------------+----------------------------------------------------------------------------------+----------------
 664    | 1      | 0001000111000000 | 2           | {HEAP_XMAX_EXCL_LOCK,HEAP_XMAX_LOCK_ONLY,HEAP_XMIN_COMMITTED,HEAP_XMAX_IS_MULTI} | {}
(1 row)

 xid | mode
-----+-------------
 665 | sh
 666 | fornokeyupd
(2 rows)

 num_mxids | num_members | members_size | oldest_multixact
-----------+-------------+--------------+------------------
 1         | 2           | 10           | 1
(1 row)

 txid_current
--------------
 667
(1 row)
```

Birinchi so'rovda `t_xmax` oddiy xid, `HEAP_XMAX_LOCK_ONLY` yoqiq. Savepoint'dan keyin `t_xmax` 1: bu MultiXactId (xid emas: xid va MultiXactId alohida sanagichlardan beriladi). `HEAP_XMAX_IS_MULTI` yoqildi, a'zolar ikkita: `sh` (ota tranzaksiya) va `fornokeyupd` (subtransaction). `pg_get_multixact_stats()` esa PG19 yangiligi: yaratilgan MultiXact'lar va a'zolar soni, members hajmi (baytda) va eng eski MultiXact.

### Tashqi kalit va MultiXact ichidagi update

Endi muammo bo'limidagi holat: child'ga qator qo'shish parent qatorini `KEY SHARE` qiladi, so'ng parent shu tranzaksiyada (boshqa savepoint ichida) yangilanadi. Eski tuple'ning `xmax` i MultiXactId bo'ladi; a'zolar ichida updater (`nokeyupd`) bor, shuning uchun `HEAP_XMAX_LOCK_ONLY` yo'q. Yangi versiya esa keysh lockni o'zida davom ettiradi.

```pg run
create extension pageinspect;
create table parent (id int primary key, name text);
create table child (id int primary key, parent_id int references parent(id));
insert into parent values (1, 'a');
begin;
savepoint a;
insert into child values (1, 1);
select t_xmax, (heap_tuple_infomask_flags(t_infomask, t_infomask2)).raw_flags from heap_page_items(get_raw_page('parent', 0)) where lp = 1;
savepoint b;
update parent set name = 'b' where id = 1;
select lp, t_xmax, (heap_tuple_infomask_flags(t_infomask, t_infomask2)).raw_flags from heap_page_items(get_raw_page('parent', 0)) order by lp;
select * from pg_get_multixact_members((select t_xmax from heap_page_items(get_raw_page('parent', 0)) where lp = 1));
commit;
select lp, t_xmax, (heap_tuple_infomask_flags(t_infomask, t_infomask2)).raw_flags from heap_page_items(get_raw_page('parent', 0)) order by lp;
select * from pg_get_multixact_stats();
select mxid_age(relminmxid) as age, relminmxid from pg_class where relname = 'parent';
```

```text
 t_xmax | raw_flags
--------+----------------------------------------------------------------------------------
 667    | {HEAP_HASVARWIDTH,HEAP_XMAX_KEYSHR_LOCK,HEAP_XMAX_LOCK_ONLY,HEAP_XMIN_COMMITTED}
(1 row)

 lp | t_xmax | raw_flags
----+--------+------------------------------------------------------------------------------------------------
 1  | 1      | {HEAP_HASVARWIDTH,HEAP_XMAX_EXCL_LOCK,HEAP_XMIN_COMMITTED,HEAP_XMAX_IS_MULTI,HEAP_HOT_UPDATED}
 2  | 667    | {HEAP_HASVARWIDTH,HEAP_XMAX_KEYSHR_LOCK,HEAP_XMAX_LOCK_ONLY,HEAP_UPDATED,HEAP_ONLY_TUPLE}
(2 rows)

 xid | mode
-----+----------
 667 | keysh
 668 | nokeyupd
(2 rows)

 lp | t_xmax | raw_flags
----+--------+------------------------------------------------------------------------------------------------
 1  | 1      | {HEAP_HASVARWIDTH,HEAP_XMAX_EXCL_LOCK,HEAP_XMIN_COMMITTED,HEAP_XMAX_IS_MULTI,HEAP_HOT_UPDATED}
 2  | 667    | {HEAP_HASVARWIDTH,HEAP_XMAX_KEYSHR_LOCK,HEAP_XMAX_LOCK_ONLY,HEAP_UPDATED,HEAP_ONLY_TUPLE}
(2 rows)

 num_mxids | num_members | members_size | oldest_multixact
-----------+-------------+--------------+------------------
 1         | 2           | 10           | 1
(1 row)

 age | relminmxid
-----+------------
 1   | 1
(1 row)
```

Bu natijada ikki narsa muhim. Birinchi: MultiXact commit'dan keyin ham tuple'da turadi. U `VACUUM` freeze qilguncha yoki tuple o'chirilguncha qoladi, shuning uchun commit MultiXact'ni "yo'q qilmaydi". Ikkinchi: `mxid_age(relminmxid)` jadvalning eng eski MultiXact yoshi, wraparound nazorati shu qiymatga tayanadi.

### Diskdagi tuzilma: offsets va members

`pg_multixact` papkasida ikkita SLRU bor. `offsets` MultiXactId bo'yicha indekslanadi va har MultiXact a'zolari `members` da qayerdan boshlanishini aytadi. `members` da har a'zo uchun xid va qulf bayrog'i turadi; ular 4 ta xid va 4 bayt bayroqdan iborat 20 baytli guruhlarda joylashadi, 8 kB sahifaga 409 guruh (1636 a'zo) sig'adi. MultiXact ichida update bo'lishi mumkin, shuning uchun ular pg_xact kabi crash'dan keyin ham saqlanishi shart: kelajakda tuple'ni o'qiydigan tranzaksiya updater commit qilgan-qilmaganini aniqlashi kerak.

PG19'da members offset'i 64-bitli bo'ldi (release notes). Hujjat esa yaratilgan a'zo yozuvlari 2 milliarddan oshsa (`pg_multixact/members` da qariyb 10GB) barcha jadvallar uchun aggressive vacuum'lar tez-tez bo'lishini aytadi: ya'ni members hajmi ham yoshga o'xshab monitoring ob'ekti.

Qidiruvni tezlashtirish uchun har backend lokal `MXactCache` ushlaydi: 256 yozuvli kesh, u tranzaksiya tugagach tozalanadi. Shu sabab bir tranzaksiya ichida bir MultiXact'ni qayta-qayta o'qish arzon, keyingi tranzaksiya esa yana SLRU'ga murojaat qiladi.

### SLRU raqobati

Offsets va members SLRU'lari shared memory'da buferga ega: `multixact_offset_buffers` (laboratoriyada 16) va `multixact_member_buffers` (32). Ikkalasi faqat server ishga tushganda o'zgaradi (restart kerak). Wait event'lar LWLock turida: `MultiXactOffsetSLRU` va `MultiXactMemberSLRU` (SLRU keshiga kirish), `MultiXactOffsetBuffer` va `MultiXactMemberBuffer` (SLRU buferidagi I/O kutish). Bu ro'yxat 25-darsdagi `SubtransSLRU` bilan bir oiladan: ikkalasi ham "ko'p tranzaksiya bir xil kichik SLRU sahifasiga uriladi" degani.

### Tozalash: freeze va wraparound

MultiXactId ham 32-bitli sanagich, xid kabi tugash xavfi bor. Tuple'lardagi eski MultiXact'larni `VACUUM` freeze paytida tozalaydi: ularni olib tashlaydi yoki yangiroq qiymat bilan almashtiradi. Eng eski qiymat `pg_class.relminmxid` va `pg_database.datminmxid` da turadi; checkpoint undan eskirgan `pg_multixact` segmentlarini o'chiradi. Yoshni `mxid_age()` bilan o'lchaysiz.

Boshqaruv parametrlari (default'lar PG19 hujjatidan):

| Parametr | Default | Vazifasi |
|---|---|---|
| `vacuum_multixact_freeze_min_age` | 5 million | freeze qilinadigan MultiXact yoshi |
| `vacuum_multixact_freeze_table_age` | 150 million | aggressive scan shu yoshdan |
| `autovacuum_multixact_freeze_max_age` | 400 million | autovacuum o'chiq bo'lsa ham majburiy vacuum |
| `vacuum_multixact_failsafe_age` | 1.6 milliard | failsafe: cost-based kechikish o'chadi, indeks tozalash kabi qo'shimcha ishlar o'tkazib yuboriladi |

PG19 yangiliklari: wraparound ogohlantirishi 40 milliondan 100 millionga ko'tarildi (server qolgan MultiXact 100 milliondan kam bo'lganda ogohlantiradi, 3 milliondan kam qolsa yangi MultiXact yaratishni rad etadi), va autovacuum navbat ballida `autovacuum_freeze_score_weight` hamda `autovacuum_multixact_freeze_score_weight` vaznlari paydo bo'ldi (oshirilsa, MultiXact yoshi jadval ballini ko'proq oshiradi va shunday jadvallar autovacuum navbatida oldinroq turadi).

## Misol: ikki sessiyada qulf va MultiXact

Haqiqiy raqobatni ikki sessiyada ko'rish uchun ikki psql kerak. Laboratoriya bitta sessiya bilan ishlaydi, shuning uchun bu jadvalni oddiy `psql` da o'zingiz sinab ko'ring (`inv` jadvali yuqoridagi kabi).

| Qadam | Sessiya A | Sessiya B |
|---|---|---|
| 1 | `begin; select * from inv where id = 1 for share;` | |
| 2 | | `begin; select * from inv where id = 1 for share;` (kutmaydi) |
| 3 | `select t_xmax, t_infomask from heap_page_items(get_raw_page('inv', 0)) where lp = 1;` | |
| 4 | | `update inv set qty = 11 where id = 1;` (kutadi) |
| 5 | `commit;` | |
| 6 | | `update` tugaydi (A qulfi bo'shadi) |

Birinchi `FOR SHARE` da `xmax` A'ning xid'i. B kelgach ikki locker bo'ladi, `xmax` MultiXactId bo'ladi, `HEAP_XMAX_IS_MULTI` yoqiladi (3-qadamdagi so'rovdan buni ko'rasiz) va `pg_get_multixact_members` ikkala xid'ni `sh` rejimida beradi. B'ning `UPDATE`'i `NO KEY UPDATE` oladi, u `FOR SHARE` bilan to'qnashadi, shuning uchun A commit qilguncha kutadi. Boshqa variant: A `FOR KEY SHARE` olsa, B'ning kalitga tegmaydigan `UPDATE`'i kutmaydi va MultiXact ichida updater paydo bo'ladi.

### Mashq: savepoint bilan MultiXact hosil qilish

Starter bitta tranzaksiyada 1-qatorni ikki xil qulflaydi, lekin MultiXact hosil bo'lmaydi. Ikkinchi qulfdan oldin savepoint qo'shing.

```pg run
create extension pageinspect;
create table inv (id int primary key, qty int not null);
insert into inv values (1, 10), (2, 20);

begin;
select * from inv where id = 1 for share;
select * from inv where id = 1 for no key update;
commit;
```

```pg test
select 'xmax MultiXactId (HEAP_XMAX_IS_MULTI yoqilgan)' as test,
       exists (select 1 from heap_page_items(get_raw_page('inv', 0))
               where lp = 1 and t_infomask & 4096 <> 0) as ok;
select 'HEAP_XMAX_LOCK_ONLY yoqiq (update yo''q)' as test,
       exists (select 1 from heap_page_items(get_raw_page('inv', 0))
               where lp = 1 and t_infomask & 128 <> 0) as ok;
select 'MultiXact ikki a''zoga ega' as test,
       coalesce((select case when h.t_infomask & 4096 <> 0
                        then (select count(*) from pg_get_multixact_members(h.t_xmax)) end
                 from heap_page_items(get_raw_page('inv', 0)) h where h.lp = 1) = 2, false) as ok;
select 'a''zo rejimlari: sh va fornokeyupd' as test,
       coalesce((select case when h.t_infomask & 4096 <> 0
                        then (select array_agg(m.mode order by m.mode) from pg_get_multixact_members(h.t_xmax) m) end
                 from heap_page_items(get_raw_page('inv', 0)) h where h.lp = 1) = array['fornokeyupd','sh'], false) as ok;
select '2-qator tegilmagan (xmax 0)' as test,
       (select t_xmax from heap_page_items(get_raw_page('inv', 0)) where lp = 2) = 0 as ok;
select '1-qator qiymati o''zgarmagan' as test,
       (select qty from inv where id = 1) = 10 as ok;
```

## Qachon qo'llamaslik kerak

- Bir qatorga ko'p sessiya `FOR SHARE` bilan urilmasin. Hisoblagich yoki "umumiy" qator ("sozlamalar" jadvalining bitta qatori) ni hamma tranzaksiya qulflasa, MultiXact'lar ko'payadi va SLRU raqobati paydo bo'ladi. Muammoni bitta qatorni ko'paytirish (shard qilish) yoki qulfsiz o'qish bilan hal qiling.
- Kerak bo'lmasa `SELECT ... FOR SHARE` ishlatmang. Ko'pchilik hollarda oddiy `SELECT` (MVCC snapshot) yetadi; qulf faqat o'qilgan qatorni boshqa tranzaksiya o'zgartirmasligini kafolatlash kerak bo'lganda kerak.
- Tashqi kalitni "ehtiyotan" qo'yish ham bepul emas. Juda "issiq" parent qatorlari (global mijoz, kategoriya) va yozuv oqimi yuqori bo'lsa, FK tekshiruvi MultiXact manbai bo'ladi. Qatorlar soni kam, yozuv oqimi yuqori bo'lgan parent'larda tashqi kalitni ilova darajasidagi tekshiruv yoki boshqa model bilan almashtirishni o'ylab ko'ring. Ammo bu yo'lni ma'lumot yaxlitligini yo'qotish narxida tanlamang: avval o'lchang.
- Savepoint va qulfni ichma-ich ko'p ishlatmang (25-dars): har bir subtransaction MultiXact a'zosiga aylanishi mumkin.
- `multixact_*_buffers` ni oshirish bilan muammoni yopmang. Bufer raqobatni yumshatadi, lekin qulf naqshini o'zgartirmaydi.
- Uzoq tranzaksiya ichida qulflarni ushlab turmang: tuple'dagi MultiXact tozalanishi uchun `VACUUM` ularning yoshi bo'yicha ishlaydi, uzoq tranzaksiya ularni oldinga siljitishga to'sqinlik qiladi (28-dars).

## Production'da

- `pg_stat_activity` da `wait_event` `MultiXactOffsetSLRU`, `MultiXactMemberSLRU`, `MultiXactOffsetBuffer` yoki `MultiXactMemberBuffer` ko'p backend'larda ko'rinsa, qulf naqshini tekshiring: qaysi jadvalda `FOR SHARE`, tashqi kalitlar, savepoint ko'p.
- PG19'da `pg_get_multixact_stats()` ni doimiy monitoring'ga qo'shing: `num_mxids` (ishlatilgan MultiXact'lar), `num_members` (a'zolar soni), `members_size` (diskdagi hajm) va `oldest_multixact`. Keskin o'sish yuqoridagi manbalardan birini bildiradi.
- Eski versiyalarda `mxid_age(datminmxid)` ni `pg_database` bo'yicha va `mxid_age(relminmxid)` ni `pg_class` bo'yicha kuzating; 150 millionga yaqinlashganda jadvalni ko'rib chiqing, 400 million `autovacuum_multixact_freeze_max_age` chegarasi.
- `pg_multixact/members` papkasi hajmi bir necha GB dan oshsa, autovacuum'ning o'sha jadvallarni aggressive tozalashi ehtimoli bor; uzoq tranzaksiyalar va tayyorlangan (prepared) tranzaksiyalarni tekshiring, chunki ular `relminmxid` ni oldinga surishga to'sqinlik qiladi.
- Hujjatda ko'rsatilgan: MultiXact sonidagi keskin o'sish sababi tashqi kalit tekshiruvi bilan `UPDATE`, bir vaqtdagi `SELECT FOR SHARE` yoki savepoint bo'lishi mumkin. Shu uch narsani avval tekshiring.
- Ilovada `FOR SHARE` ni `FOR KEY SHARE` ga almashtirish mumkin bo'lsa, almashtiring: u kamroq to'qnashadi va kam MultiXact beradi, lekin faqat kalitni himoya qilish yetarli bo'lsagina.

## Xulosa

- Tuple sarlavhasida `xmax` uchun bitta joy bor. Bir nechta locker bo'lsa, `xmax` ga `MultiXactId` yoziladi va `HEAP_XMAX_IS_MULTI` yoqiladi; haqiqiy ro'yxat `pg_multixact` ning offsets va members SLRU'larida.
- To'rt qulf darajasi (`KEY SHARE`, `SHARE`, `NO KEY UPDATE`, `UPDATE`): shuning uchun tashqi kalit tekshiruvi va kalitsiz `UPDATE` bir-birini kutmaydi, lekin ikkalasi birga MultiXact hosil qiladi.
- MultiXact ichida update ham bo'lishi mumkin, qulflar esa subtransaction'ga bog'lanadi. Savepoint bitta sessiyada ham MultiXact yaratadi.
- MultiXact commit'dan keyin ham tuple'da qoladi; uni `VACUUM` freeze'da tozalaydi. `relminmxid`, `datminmxid` va `mxid_age()` yoshni ko'rsatadi; chegaralar 5M, 150M, 400M va 1.6 milliard.
- Raqobat `MultiXactOffsetSLRU` va `MultiXactMemberSLRU` wait event'larida ko'rinadi; PG19'da `pg_get_multixact_stats()` va 100 million ogohlantirishi bor.
- Keyingi dars: Transaction ID wraparound va freeze: 32-bitli xid nega tugaydi va uni nima to'xtatadi.
