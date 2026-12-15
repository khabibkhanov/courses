---
n: 28
slug: uzun-tranzaksiya
title: "Uzun tranzaksiyalar va idle in transaction: xavf va monitoring"
summary: "Ochiq tranzaksiya to'rt narsani ushlab turadi: xmin ufqini (VACUUM dead tuple'larni olib tashlay olmaydi), qulflarni (DDL va yozuvchilar kutadi), xid yoshini (freeze to'xtaydi) va ulanishni. idle in transaction eng zararlisi, chunki hech narsa qilmasdan hammasini ushlab turadi. pg_stat_activity ustunlari, ufqni ushlab turuvchi manbalar (prepared tranzaksiya, slot, standby), timeout'lar va monitoring so'rovlari."
duration: 60
sources:
  - id: pg-monitoring
    note: "monitoring.sgml: pg_stat_activity (state, xact_start, state_change, backend_xid, backend_xmin; 'idle in transaction' va 'idle in transaction (aborted)' holatlari), pg_stat_database (idle_in_transaction_time, sessions_abandoned), pg_stat_replication.backend_xmin (hot_standby_feedback), pg_prepared_xacts, pg_replication_slots; config.sgml: idle_in_transaction_session_timeout, transaction_timeout, idle_session_timeout va ularning o'zaro ta'siri"
  - id: pg-vacuum
    note: "maintenance.sgml: tiklash qadamlari (prepared tranzaksiyalar, uzoq tranzaksiyalar, eski replication slot'lar), age(backend_xid), age(backend_xmin), age(xmin), age(catalog_xmin) bilan qidirish; vacuumlazy.c VERBOSE chiqishi: 'dead but not yet removable' va 'removable cutoff'; snapmgr.c SnapshotResetXmin"
  - id: rogov
    note: "Kitobning xmin ufqi, uzoq tranzaksiyalar va bloat haqidagi qismi (PostgreSQL 14 bo'yicha) fon sifatida; pg_stat_activity ustunlari, timeout'lar va VACUUM VERBOSE xabarlari PG19 hujjati va manbasi bilan qayta tekshirilgan"
quiz:
  - q: "Nega bir ochiq tranzaksiya butun serverda VACUUM'ning dead tuple'larni olib tashlashiga to'sqinlik qila oladi?"
    options:
      - "Chunki u jadvalga ACCESS EXCLUSIVE qulf qo'yadi va VACUUM kira olmaydi"
      - "Chunki VACUUM faqat hamma tranzaksiya ko'rmaydigan tuple'larni olib tashlay oladi: ochiq tranzaksiyaning snapshot'i (xmin ufqi) eski versiyalarni hali ko'rishi mumkin, shuning uchun ufqdan yangi o'lik versiyalar 'dead but not yet removable' bo'lib qoladi"
      - "Chunki VACUUM har tranzaksiya tugashini kutishi shart"
      - "Chunki uzoq tranzaksiya WAL yozishni to'xtatadi"
    answer: 1
    explain: "VACUUM tuple'ni faqat undan eski snapshot qolmaganda olib tashlaydi. Eng eski xmin (pg_stat_activity.backend_xmin, prepared tranzaksiya, slot xmin) ufqni belgilaydi. VACUUM VERBOSE'dagi 'removable cutoff' va 'dead but not yet removable' shuni ko'rsatadi. Jadval qulfi esa asosiy sabab emas."
  - q: "Qaysi holat eng xavfli deb hisoblanadi va nega?"
    options:
      - "active: so'rov ishlayapti, shuning uchun u hamma narsani ushlab turadi"
      - "idle: ulanish ochiq, tranzaksiya yo'q, shuning uchun u qulf va xmin ushlaydi"
      - "fastpath function call: u uzoq davom etadi"
      - "idle in transaction: tranzaksiya ochiq (qulflar, xid va, RR/Serializable'da, snapshot ushlab turiladi), lekin klient hech narsa qilmayapti, ya'ni resurslar behuda band"
    answer: 3
    explain: "idle in transaction'da ilova BEGIN qilgan va javob kutmayapti (tashqi API, foydalanuvchi kiritishi, unutilgan commit). Server hech qanday ish qilmaydi, lekin qulflar, xid va snapshot ufqi ushlanadi. Oddiy idle (tranzaksiyasiz) holat bunday zarar keltirmaydi."
  - q: "Qaysi sozlama tranzaksiya ichida klient so'rov yubormay turgan sessiyani avtomatik uzadi?"
    options:
      - "idle_in_transaction_session_timeout"
      - "statement_timeout"
      - "lock_timeout"
      - "idle_session_timeout"
    answer: 0
    explain: "idle_in_transaction_session_timeout ochiq tranzaksiyada kutayotgan sessiyani uzadi. idle_session_timeout tranzaksiyasiz idle ulanish uchun, statement_timeout bitta buyruq uchun, lock_timeout qulf kutish uchun. Barchasining default'i 0 (o'chiq)."
  - q: "Hamma uzoq tranzaksiyalarni tugatdingiz, lekin vacuum eski tuple'larni baribir olib tashlay olmayapti. Yana qayerda xmin ufqi ushlanib qolgan bo'lishi mumkin?"
    options:
      - "Faqat pg_stat_activity'da; boshqa joy yo'q"
      - "pg_class.relpages ustunida"
      - "Tayyorlangan (prepared) tranzaksiyada (pg_prepared_xacts), replication slot'da (xmin, catalog_xmin) yoki hot_standby_feedback yoqilgan standby'da (pg_stat_replication.backend_xmin)"
      - "Faqat WAL archive'da"
    answer: 2
    explain: "Hujjat tiklash qadamlarida aynan shu uchtasini sanaydi: prepared tranzaksiyalar (age(transactionid)), ochiq sessiyalar (age(backend_xid), age(backend_xmin)) va eski slot'lar (age(xmin), age(catalog_xmin)). Standby'ning xmin'i hot_standby_feedback orqali primary'ga yetadi."
  - q: "Ikki sessiya idle in transaction: biri READ COMMITTED'da faqat SELECT qilgan, ikkinchisi REPEATABLE READ'da faqat SELECT qilgan. Qaysi biri xmin ufqini kuchliroq ushlab turadi?"
    options:
      - "Ikkalasi bir xil"
      - "REPEATABLE READ: snapshot butun tranzaksiya davomida saqlanadi. READ COMMITTED'da snapshot har buyruqdan keyin bo'shatiladi va xid ajratilmagan bo'lsa, backend_xmin bo'sh bo'ladi"
      - "READ COMMITTED, chunki u qayta-qayta snapshot oladi"
      - "Hech biri: o'qiydigan tranzaksiya ufqqa ta'sir qilmaydi"
    answer: 1
    explain: "snapmgr.c: ro'yxatdan o'tgan snapshot qolmasa, PGPROC xmin'i bekor qilinadi. RC'da snapshot buyruq oxirida qo'yib yuboriladi, RR/Serializable'da tranzaksiya oxirigacha ushlanadi. Lekin RC'da ham yozuv qilgan (xid olgan) idle in transaction sessiya backend_xid bilan ufqni ushlab turadi, shuning uchun uni ham qisqartirish kerak."
  - q: "transaction_timeout = 1min va statement_timeout = 2min qilib qo'yildi. Sessiya 90 soniya davom etadigan bitta buyruq berdi. Nima bo'ladi?"
    options:
      - "Buyruq 2 daqiqagacha ishlaydi"
      - "Sessiya darhol uziladi"
      - "Buyruq 60 soniyada bekor qilinadi, chunki ikkala timeout bir vaqtda ishlaydi va qisqasi g'olib: bu yerda statement_timeout bilan farq yo'q"
      - "transaction_timeout 1 daqiqada tranzaksiyani uzadi; statement_timeout e'tiborsiz qoladi, chunki hujjatga ko'ra transaction_timeout kichik yoki teng bo'lsa, uzunroq timeout e'tiborga olinmaydi"
    answer: 3
    explain: "config.sgml: transaction_timeout idle_in_transaction_session_timeout yoki statement_timeout dan qisqa yoki teng bo'lsa, uzunroq timeout e'tiborga olinmaydi. Natijada tranzaksiya 1 daqiqada tugatiladi. Prepared tranzaksiyalar bu timeout'ga bo'ysunmaydi."
task:
  title: "Uzoq tranzaksiya monitoring view'si va timeout'lar"
  prompt: |
    Starter `long_tx` view'ini yaratadi, lekin u noto'g'ri: o'z sessiyangizni ham, boshqa har qanday ochiq tranzaksiyani ham qaytaradi, `idle in transaction` holatini alohida ajratmaydi va rol uchun timeout'lar sozlanmagan.

    1. `long_tx` ni qayta yarating (`create or replace view`): u o'z backend'ingizni (`pg_backend_pid()`) chiqarib tashlasin va faqat `xact_start` bor sessiyalardan `idle in transaction` yoki `idle in transaction (aborted)` holatidagilarni yoki 5 daqiqadan uzoq ochiq tranzaksiyalarni qaytarsin. Ustunlar: `pid`, `state`, `xact_start`, `xact_age` (`now() - xact_start`), `idle_age` (`now() - state_change`), `backend_xid`, `backend_xmin`, `query`.
    2. Joriy rol uchun `alter role current_user set ...` bilan `idle_in_transaction_session_timeout = '5min'` va `transaction_timeout = '1h'` qiymatlarini o'rnating.
  lang: sql
  starter: |
    create view long_tx as
    select pid, state, xact_start,
           now() - xact_start as xact_age,
           now() - state_change as idle_age,
           backend_xid, backend_xmin, query
    from pg_stat_activity
    where xact_start is not null;
  solution: |
    create view long_tx as
    select pid, state, xact_start,
           now() - xact_start as xact_age,
           now() - state_change as idle_age,
           backend_xid, backend_xmin, query
    from pg_stat_activity
    where pid <> pg_backend_pid()
      and xact_start is not null
      and (state in ('idle in transaction', 'idle in transaction (aborted)')
           or now() - xact_start > interval '5 minutes');

    alter role current_user set idle_in_transaction_session_timeout = '5min';
    alter role current_user set transaction_timeout = '1h';
  solutionNotes: |
    - `pid <> pg_backend_pid()` monitoring so'rovining o'zini natijadan chiqaradi: aks holda har qanday so'rov (jumladan view'ni o'qish) `xact_start` bor, 'ochiq tranzaksiya' ko'rinadi.
    - `idle in transaction (aborted)` holati ham kerak: xato bo'lgan, lekin `ROLLBACK` berilmagan tranzaksiya ham qulf va xid ushlab turadi.
    - `xact_age` va `idle_age` ikki xil narsani o'lchaydi: tranzaksiya qancha davom etayotgani va klient qancha vaqtdan beri jim ekani. Ularni solishtirib "ilova tashqi chaqiruvni kutyapti" holatini topasiz.
    - `alter role ... set` yangi sessiyalar uchun amal qiladi, mavjud sessiyaga ta'sir qilmaydi. Parametrlar `pg_db_role_setting` da saqlanadi.
    - `transaction_timeout` (1 soat) `idle_in_transaction_session_timeout` (5 daqiqa) dan uzoq, shuning uchun ikkalasi ham foydali: idle timeout jim qolganlarni, transaction_timeout esa doimo band, lekin juda uzoq tranzaksiyalarni to'xtatadi. `statement_timeout` ni ham alohida o'ylab qo'ying.
    - PGlite'da bitta sessiya bor va `statement_timeout` ishlamaydi, shuning uchun bu mashqda faqat view tuzilishi va saqlangan sozlamalar tekshiriladi.
  checklist:
    - "long_tx o'z backend'ini (pg_backend_pid) chiqarib tashlaydi"
    - "idle in transaction va aborted holatlari yoki 5 daqiqadan uzoq tranzaksiyalar filtrlanadi"
    - "Ustunlar: pid, state, xact_start, xact_age, idle_age, backend_xid, backend_xmin, query"
    - "idle_in_transaction_session_timeout = 5min va transaction_timeout = 1h rol uchun saqlangan"
---

## Muammo

Ilova buyurtmani qabul qilganda tranzaksiya ochadi, qatorlarni yozadi va to'lov provayderining API'siga so'rov yuboradi, javobni tranzaksiya ichida kutadi. Bir kuni provayder sekinlashadi, so'rov 40 soniyadan keyin timeout beradi, lekin ba'zi workerlar xatoni ushlamasdan ulanishni pool'ga qaytaradi. Natijada o'nlab ulanish `idle in transaction` holatida osilib qoladi. Bir soatdan keyin `orders` jadvali kutilmagan darajada shishgan, indekslar kattalashgan, so'rovlar sekin. Autovacuum ishlayapti, lekin jadval hajmi kamaymaydi. Navbatdagi migratsiya `ALTER TABLE` ni boshlaydi va qulf navbatida turib qoladi, uning ortida esa barcha yangi so'rovlar to'planadi.

Bu holat bitta sababdan: ochiq tranzaksiya. U hech narsa qilmayapti, lekin ko'p narsani ushlab turibdi. Bu darsda uzoq tranzaksiyaning to'rt xil narxini, ufqni ushlab turuvchi barcha manbalarni (faqat sessiyalar emas), timeout'larni va monitoring so'rovlarini ko'rasiz. Xid yoshi va wraparound 27-darsda, qulf navbati va `lock_timeout` 70-darsda batafsil.

## Asosiy g'oya

### Uzoq tranzaksiya nimani ushlab turadi

1. **Xmin ufqi (bloat).** VACUUM dead tuple'ni faqat undan eski snapshot qolmagandagina olib tashlaydi. Ochiq tranzaksiyaning snapshot'i (RR va Serializable'da butun tranzaksiya davomida) shu tranzaksiya boshlanganidan keyin o'lgan versiyalarni ham "kerak bo'lishi mumkin" qilib qo'yadi. Ular `dead but not yet removable` bo'lib qoladi. Hujjat `idle_in_transaction_session_timeout` tavsifida shuni aytadi: qulf ushlanmasa ham ochiq tranzaksiya yaqinda o'lgan tuple'larni tozalashga to'sqinlik qiladi va bloat'ga hissa qo'shadi.
2. **Qulflar.** Tranzaksiya olgan jadval va qator qulflari tranzaksiya oxirigacha ushlanadi. Eng oddiy `SELECT` ham `ACCESS SHARE` oladi va DDL (`ALTER TABLE`) uni kutadi; DDL kutayotganda unga ergashgan yangi so'rovlar ham uning ortida turadi.
3. **Xid yoshi.** Yozuv qilgan tranzaksiya `backend_xid` ga ega, snapshot ushlagani `backend_xmin` ga. Ikkalasi ham vacuum'ning `relfrozenxid` ni oldinga surishiga to'sqinlik qiladi va oxir-oqibat wraparound xavfini oshiradi (27-dars).
4. **Ulanish va xotira.** Har ochiq sessiya bitta ulanish va backend jarayoni; pool to'lib, yangi mijozlar kira olmay qolishi mumkin.

### Uch xil "uzun"

- `active`, uzoq davom etayotgan bitta so'rov (hisobot, katta migratsiya). Xmin ufqini u ishlayotgan vaqtda ushlaydi.
- `idle in transaction`: tranzaksiya ochiq, klient hech narsa yubormayapti. Eng zararlisi, chunki foydali ish yo'q, lekin hamma narsa band.
- `idle in transaction (aborted)`: tranzaksiyadagi buyruq xato bergan, lekin klient `ROLLBACK` bermagan. Hujjat uni `idle in transaction` ga o'xshash deydi, qulflar va xid ushlanadi.

Tranzaksiyasiz `idle` ulanish bu ro'yxatga kirmaydi: u xmin ham, qulf ham ushlamaydi.

### Ufqni kim ushlaydi

Eng eski `xmin` faqat `pg_stat_activity` da emas. VACUUM uchun ufqni belgilaydigan manbalar:

| Manba | Qayerdan ko'rinadi | Nega xavfli |
|---|---|---|
| ochiq sessiya | `pg_stat_activity.backend_xid`, `backend_xmin` | oddiy uzoq yoki idle tranzaksiya |
| prepared tranzaksiya | `pg_prepared_xacts.transaction` | sessiyasiz, restart'dan keyin ham saqlanadi |
| replication slot | `pg_replication_slots.xmin`, `catalog_xmin` | ishlatilmayotgan slot yillar davomida ufqni ushlaydi |
| standby (`hot_standby_feedback`) | `pg_stat_replication.backend_xmin` | replikadagi uzoq so'rov primary'da bloat beradi |

Hujjat wraparound tiklash qadamlarida aynan shuni sanaydi: `age(backend_xid)` va `age(backend_xmin)` katta sessiyalar, `age(transactionid)` katta prepared tranzaksiyalar, `age(xmin)` yoki `age(catalog_xmin)` katta slot'lar. `PREPARED` tranzaksiyalar `transaction_timeout` ga ham bo'ysunmaydi (hujjat), shuning uchun ularni alohida kuzatish kerak.

## Chuqurroq: pg_stat_activity, snapshot va timeout'lar

### Ustunlar

`pg_stat_activity` dagi tegishli ustunlar:

| Ustun | Ma'nosi |
|---|---|
| `state` | `active`, `idle`, `idle in transaction`, `idle in transaction (aborted)` va boshqalar |
| `xact_start` | joriy tranzaksiya boshlangan vaqt |
| `state_change` | `state` oxirgi marta o'zgargan vaqt |
| `query_start` va `query` | oxirgi (yoki joriy) so'rov va uning boshlanishi |
| `backend_xid` | tranzaksiya xid olgan bo'lsa, shu xid |
| `backend_xmin` | backend'ning xmin ufqi |

`idle in transaction` ni topishda `now() - state_change` (klient qancha vaqt jim) va `now() - xact_start` (tranzaksiya yoshi) ni birga ishlatiladi. `query` ustuni esa shu holatda eng so'nggi bajarilgan buyruqni ko'rsatadi: uzoq tranzaksiyani qaysi kod ochganini shundan topasiz.

Laboratoriyadagi bitta sessiyaning o'zida ham o'z ma'lumotini ko'rish mumkin: `pg_stat_activity` da o'z backend'imiz qatori, `pg_locks` da tranzaksiyaning ikki qulfi (`virtualxid` va `transactionid`) va ufqni belgilovchi manbalar ro'yxati. Timeout'larning default qiymatlari ham ko'rinadi.

```pg run
select name, setting, unit, context from pg_settings where name in ('idle_in_transaction_session_timeout','transaction_timeout','idle_session_timeout','statement_timeout','lock_timeout') order by name;
begin;
select pg_current_xact_id() is not null as xid_bor;
select state, xact_start is not null as xact_bor, backend_xid is not null as backend_xid_bor, backend_xmin is not null as backend_xmin_bor, age(backend_xmin) as xmin_age, backend_type from pg_stat_activity where pid = pg_backend_pid();
select locktype, mode, granted from pg_locks where pid = pg_backend_pid() and locktype in ('virtualxid','transactionid') order by locktype;
select 'activity' as manba, count(*) as soni, max(age(backend_xmin)) as eng_katta_yosh from pg_stat_activity where backend_xmin is not null
union all select 'prepared', count(*), max(age(transaction)) from pg_prepared_xacts
union all select 'slot', count(*), max(greatest(age(xmin), age(catalog_xmin))) from pg_replication_slots where xmin is not null or catalog_xmin is not null;
rollback;
select datname, sessions_abandoned, idle_in_transaction_time from pg_stat_database where datname = current_database();
```

```text
 name                                | setting | unit | context
-------------------------------------+---------+------+---------
 idle_in_transaction_session_timeout | 0       | ms   | user
 idle_session_timeout                | 0       | ms   | user
 lock_timeout                        | 0       | ms   | user
 statement_timeout                   | 0       | ms   | user
 transaction_timeout                 | 0       | ms   | user
(5 rows)

 xid_bor
---------
 t
(1 row)

 state  | xact_bor | backend_xid_bor | backend_xmin_bor | xmin_age | backend_type
--------+----------+-----------------+------------------+----------+--------------------
 active | t        | t               | t                | 0        | standalone backend
(1 row)

 locktype      | mode          | granted
---------------+---------------+---------
 transactionid | ExclusiveLock | t
 virtualxid    | ExclusiveLock | t
(2 rows)

 manba    | soni | eng_katta_yosh
----------+------+----------------
 activity | 1    | 0
 prepared | 0    | NULL
 slot     | 0    | NULL
(3 rows)

 datname  | sessions_abandoned | idle_in_transaction_time
----------+--------------------+--------------------------
 postgres | 0                  | 0
(1 row)
```

Hamma timeout 0, ya'ni o'chiq: PostgreSQL ularni o'zi yoqmaydi. Ochiq tranzaksiyadagi o'z qatoringizda `backend_xid` va `backend_xmin` bor (yozuv xid ajratdi, snapshot xmin berdi) va `pg_locks` da tranzaksiyaning ikkala qulfi turibdi: `transactionid` (xid'ning o'zi) va `virtualxid`. Manbalar jadvalida laboratoriyada faqat bitta sessiya (o'zimiz) ufq ushlaydi; prepared tranzaksiya va slot yo'q (`max_prepared_transactions` 0). Oxirgi so'rov: `pg_stat_database` da `idle_in_transaction_time` (sessiyalar `idle in transaction` holatida o'tkazgan jami vaqt) va `sessions_abandoned` (klient ulanishni uzib yuborgan sessiyalar soni) kumulyativ hisoblagichlar; ularning o'sishi ilovada tranzaksiya intizomi buzilganini ko'rsatadi.

### Read Committed va Repeatable Read farqi

Snapshot'ning umri izolyatsiya darajasiga bog'liq (23-dars). Read Committed'da har buyruq o'z snapshot'ini oladi va buyruq tugagach uni qo'yib yuboradi: ro'yxatdan o'tgan snapshot qolmasa, PGPROC'ning xmin'i bekor qilinadi (`SnapshotResetXmin`, snapmgr.c). Shuning uchun faqat o'qigan va hali xid olmagan RC sessiya `idle in transaction` bo'lib turganda ham ufqni ushlamasligi mumkin. Repeatable Read va Serializable'da snapshot butun tranzaksiya davomida saqlanadi, shuning uchun `backend_xmin` oxirigacha o'sha joyda turadi. Yozuv qilgan (xid olgan) tranzaksiya esa darajadan qat'i nazar `backend_xid` bilan ufqni ushlaydi. Qisqa qoida: yozuv qilgan yoki RR/Serializable tranzaksiya qancha uzoq bo'lsa, vacuum shuncha ko'p kutadi.

### Ufq ta'siri: ikki sessiya

Ufq ta'sirini laboratoriyada ko'rsatib bo'lmaydi: bitta sessiya bor va `VACUUM` tranzaksiya ichida ishlamaydi. Uni ikki psql'da o'zingiz sinab ko'ring (`counter` jadvali keyingi blokdagidek).

| Qadam | Sessiya A | Sessiya B |
|---|---|---|
| 1 | `begin isolation level repeatable read; select count(*) from counter;` | |
| 2 | (tranzaksiyani ochiq qoldiring) | `update counter set n = n + 1;` ni ko'p marta bajaring |
| 3 | | `vacuum (verbose) counter;` |
| 4 | `commit;` | `vacuum (verbose) counter;` |

3-qadamda `VACUUM VERBOSE` chiqishida `are dead but not yet removable` soni katta bo'ladi, va `removable cutoff` A'ning snapshot'idan oldingi xid'ni ko'rsatadi (shu xabarlar vacuumlazy.c da bor). 4-qadamda A tugagach vacuum o'sha o'lik versiyalarni olib tashlaydi. Aniq sonlar sizning sozlamalaringizga bog'liq, shuning uchun qiymatlarni o'zingiz o'lchang.

### Timeout'lar

| Parametr | Nimani uzadi | Default |
|---|---|---|
| `idle_in_transaction_session_timeout` | ochiq tranzaksiyada jim turgan sessiya | 0 (o'chiq) |
| `transaction_timeout` | tranzaksiya (yoki alohida buyruq) umri, `idle in transaction` bo'lmasa ham | 0 (o'chiq) |
| `idle_session_timeout` | tranzaksiyasiz jim turgan sessiya | 0 (o'chiq) |
| `statement_timeout` | bitta buyruq | 0 (o'chiq) |
| `lock_timeout` | qulf kutish | 0 (o'chiq) |

`transaction_timeout` qisqa yoki teng bo'lsa, `idle_in_transaction_session_timeout` va `statement_timeout` ning uzunrog'i e'tiborga olinmaydi. Prepared tranzaksiyalar bu timeout'ga bo'ysunmaydi. Hujjat `transaction_timeout` ni `postgresql.conf` da global qo'yishni tavsiya qilmaydi: u hamma sessiyaga ta'sir qiladi (jumladan tabiiy ravishda uzoq ishlaydigan job'larga). Rol yoki baza darajasida qo'yish xavfsizroq.

### Versiyalar yig'ilishi va tozalash

Ufq ushlanmasa, vacuum nima qila oladi? Quyidagi laboratoriya bitta qatorni 150 marta yangilaydi (har yangilash alohida tranzaksiya). Sahifada 151 versiya yig'iladi, `VACUUM` esa ularning hammasini bo'shatadi, chunki hech kim eski versiyalarni ko'rmaydi. Ufq ushlangan holatda aynan shu vacuum kuchsiz bo'lardi: 151 versiya jadvalda qolardi.

```pg run
create extension pageinspect;
create table counter (id int primary key, n int not null);
insert into counter values (1, 0);
do $$
begin
  for i in 1..150 loop
    update counter set n = i where id = 1;
    commit;
  end loop;
end $$;
select count(*) as versiyalar, count(*) filter (where t_xmax = 0) as tirik from heap_page_items(get_raw_page('counter', 0)) where t_xmin is not null;
vacuum counter;
select count(*) filter (where lp_flags = 1) as normal, count(*) filter (where lp_flags = 2) as redirect, count(*) filter (where lp_flags = 3) as dead, count(*) filter (where lp_flags = 0) as unused from heap_page_items(get_raw_page('counter', 0));
select count(*) as versiyalar from heap_page_items(get_raw_page('counter', 0)) where t_xmin is not null;
```

```text
 versiyalar | tirik
------------+-------
 151        | 1
(1 row)

 normal | redirect | dead | unused
--------+----------+------+--------
 1      | 1        | 0    | 149
(1 row)

 versiyalar
------------
 1
(1 row)
```

150 yangilash 151 versiya qoldirdi, bittasi tirik. `VACUUM` dan keyin faqat 1 ta oddiy qator, 1 ta redirect (HOT zanjirning boshi) va 149 ta bo'sh slot (`unused`) qoldi. Ya'ni vacuum ishlaydi, agar unga to'sqinlik qiluvchi eski snapshot bo'lmasa. Aynan shu sababli "autovacuum ishlayapti, lekin jadval kichrayishi yo'q" holatida birinchi tekshiriladigan narsa vacuum emas, ochiq tranzaksiyalar.

## Misol: monitoring view'si va timeout

Production'da har kuni ishlatiladigan so'rovni view qilib qo'ying. Quyidagi starter ishlaydi, lekin ikkita kamchiligi bor: o'z sessiyangizni ham qaytaradi va `idle in transaction` ni ajratmaydi, rol uchun timeout ham qo'yilmagan.

### Mashq: uzoq tranzaksiya monitoring view'si va timeout'lar

`long_tx` ni to'g'rilang va rol uchun ikkita timeout qo'ying.

```pg run
create view long_tx as
select pid, state, xact_start,
       now() - xact_start as xact_age,
       now() - state_change as idle_age,
       backend_xid, backend_xmin, query
from pg_stat_activity
where xact_start is not null;
```

```pg test
select 'long_tx view mavjud' as test,
       to_regclass('long_tx') is not null as ok;
select 'ustunlar: pid, state, xact_start, xact_age, idle_age, backend_xid, backend_xmin, query' as test,
       (select count(*) from pg_attribute
        where attrelid = to_regclass('long_tx') and attnum > 0 and not attisdropped
          and attname in ('pid','state','xact_start','xact_age','idle_age','backend_xid','backend_xmin','query')) = 8 as ok;
select 'view o''z backend''ini chiqarib tashlaydi (pg_backend_pid)' as test,
       pg_get_viewdef(to_regclass('long_tx')) ~ 'pg_backend_pid' as ok;
select 'view idle in transaction holatini filtrlaydi' as test,
       pg_get_viewdef(to_regclass('long_tx')) ~ 'idle in transaction' as ok;
select 'view hozir bo''sh (boshqa ochiq tranzaksiya yo''q)' as test,
       (select count(*) from long_tx) = 0 as ok;
select 'rol uchun idle_in_transaction_session_timeout = 5min' as test,
       exists (select 1 from pg_db_role_setting s, unnest(s.setconfig) c
               where c = 'idle_in_transaction_session_timeout=5min') as ok;
select 'rol uchun transaction_timeout = 1h' as test,
       exists (select 1 from pg_db_role_setting s, unnest(s.setconfig) c
               where c = 'transaction_timeout=1h') as ok;
```

## Qachon qo'llamaslik kerak

- Hamma sessiyalarga qisqa `idle_in_transaction_session_timeout` ni ko'r-ko'rona qo'ymang. U ilovaning ulanishini uzadi: ilova xatoni ushlay olmasa, foydalanuvchi "connection terminated" xatosini ko'radi. Avval ilovada tranzaksiya chegaralarini to'g'rilang, so'ng timeout'ni xavfsizlik to'ri sifatida qo'ying.
- `transaction_timeout` ni `postgresql.conf` da global qo'ymang (hujjat tavsiya qilmaydi): u tabiiy uzoq ishlaydigan job'larni (zaxira nusxa, hisobot, migratsiya) ham uzadi. Rol yoki sessiya darajasida qo'ying.
- Uzoq tranzaksiyani "hal qilish" uchun faqat `pg_terminate_backend()` ga tayanmang: u alomatni bartaraf qiladi, sababni emas. Ilova xatosini topib tuzating, aks holda holat qaytadi. Uzishdan oldin sessiya nima kutayotganini `query`, `state_change` va `application_name` dan aniqlang.
- Tashqi API chaqiruvini, foydalanuvchi javobini yoki fayl yuklashni tranzaksiya ichida kutmang. Tranzaksiyani ochiq qoldirib "keyin commit qilarman" mantig'ini qo'llamang.
- `idle in transaction` ni shunchaki "kichik muammo" deb qoldirmang: bitta unutilgan tranzaksiya butun serverda bloat, qulf navbati va xid yoshi o'sishiga olib keladi.
- Standby'dagi uzoq so'rovlar uchun `hot_standby_feedback` ni ehtiyotsiz yoqmang: u standby'ning xmin'ini primary'ga uzatadi va primary'da bloat'ga sabab bo'lishi mumkin. Uzoq hisobotlar uchun alohida replika va to'g'ri sozlamalarni tanlang.
- Prepared tranzaksiyalardan (`PREPARE TRANSACTION`) faqat tashqi koordinator bilan, ularni kuzatish bilan foydalaning: ular sessiyadan mustaqil, restart'dan keyin ham ufqni ushlaydi va timeout'lar ularga ta'sir qilmaydi.

## Production'da

- Har daqiqada (yoki monitoring tizimi chastotasida) `long_tx` ga o'xshash so'rovni ishga tushiring va `xact_age` hamda `idle_age` bo'yicha ogohlantirish qo'ying: `idle in transaction` bir necha daqiqadan oshsa signal bering. Aniq chegarani ilova ishiga qarab o'zingiz belgilang.
- Ufqni ushlab turuvchilarni to'liq ro'yxatlang: `pg_stat_activity.backend_xmin`, `pg_prepared_xacts.transaction`, `pg_replication_slots.xmin` va `catalog_xmin`, `pg_stat_replication.backend_xmin`. Ularning `age()` sini kuzating.
- `pg_stat_database.idle_in_transaction_time` o'sishi va `sessions_abandoned` ni vaqt bo'yicha chizing: ilova tomonidagi tranzaksiya intizomi yomonlashganini birinchi ko'rsatadi.
- Rol yoki ilova ma'lumotlar bazasi darajasida timeout'larni qo'ying (`alter role app_user set idle_in_transaction_session_timeout = '5min'` kabi) va ularni xavfsizlik to'ri deb biling: ilova ularga duch kelsa xatoni ushlab, qayta urinishi kerak.
- Pool'ni to'g'ri sozlang: ulanishni qaytarishdan oldin tranzaksiya yopilganini (`ROLLBACK`) tekshiring; pool'ning "reset" rejimi shuni qiladi. Tranzaksiyani ORM'ning "context manager" iga o'rang, istisno bo'lganda rollback kafolatlansin.
- Muammo allaqachon sodir bo'lgan bo'lsa, tartib: avval qaysi manba ufqni ushlab turganini aniqlang (sessiya, prepared tranzaksiya, slot, standby), keyin to'g'ri chora ko'ring (sessiyani uzish, `ROLLBACK PREPARED`, slot'ni o'chirish), so'ng `VACUUM` va `age()` bilan natijani tekshiring.

## Xulosa

- Ochiq tranzaksiya xmin ufqini, qulflarni, xid yoshini va ulanishni ushlab turadi. Eng zararlisi `idle in transaction`: hech narsa qilmasdan hammasini band qiladi.
- Ufq faqat sessiyalardan emas: prepared tranzaksiyalar, replication slot'lar (`xmin`, `catalog_xmin`) va `hot_standby_feedback` yoqilgan standby'lar ham uni ushlaydi.
- Read Committed'da snapshot har buyruqdan keyin bo'shaydi, Repeatable Read va Serializable'da tranzaksiya oxirigacha ushlanadi; xid olgan tranzaksiya darajadan qat'i nazar `backend_xid` bilan ufqni ushlaydi.
- `pg_stat_activity` (`state`, `xact_start`, `state_change`, `backend_xid`, `backend_xmin`), `pg_stat_database.idle_in_transaction_time` va `age()` bilan kuzating; `VACUUM VERBOSE` dagi `dead but not yet removable` va `removable cutoff` ufq ta'sirini ko'rsatadi.
- Timeout'lar (`idle_in_transaction_session_timeout`, `transaction_timeout`, `idle_session_timeout`) default'da o'chiq; ularni rol darajasida qo'ying va ilovada tranzaksiya chegaralarini to'g'rilang.
- Keyingi dars: Nega VACUUM kerak: dead tuple va bloat (29-dars). Tranzaksiyalar va MVCC moduli shu yerda yakunlanadi.
