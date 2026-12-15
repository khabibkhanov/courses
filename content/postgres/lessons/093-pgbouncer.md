---
n: 93
slug: pgbouncer
title: "Connection pooling amaliyoti: PgBouncer rejimlari va prepared statement"
summary: "PgBouncer ko'p klient ulanishini oz server ulanishiga yig'adi. Session, transaction va statement rejimlari server ulanishini klientga qancha muddatga berishini belgilaydi. Transaction rejimida sessiya holati (SET, session-level advisory lock, WITH HOLD kursor, LISTEN, nomli prepared statement) keyingi klientga o'tib ketadi: buni laboratoriyada bitta sessiyada SET va SET LOCAL, pg_advisory_lock va pg_advisory_xact_lock, pg_cursors orqali ko'ramiz. Pool o'lchami, admin konsol, xavfsiz naqshlar (set_config bilan tranzaksiya lokal qiymat) va qachon pooler kerak emas."
duration: 55
sources:
  - id: pgbouncer
    note: "PgBouncer hujjati: session, transaction va statement pooling rejimlari, pool o'lchamlari va admin konsol g'oyasi. Bu manba oflayn tekshirilmadi: rejimlarning umumiy ma'nosi va xususiyatlar xaritasi keltirilgan, sozlama nomlari ko'rsatilgan, aniq default qiymatlar va versiyaga bog'liq imkoniyatlar (masalan max_prepared_statements) uchun hujjatni tekshiring"
  - id: pg-protocol
    note: "Frontend/Backend Protocol: Parse/Bind/Execute xabarlari, nomli prepared statement va portal sessiya ichida yashashi, pooler protokolni ikki tomonda gapirishi uchun asos"
  - id: pg-prepare
    note: "PREPARE: tayyorlangan statement faqat joriy sessiya davomida mavjud va sessiyalar orasida ulashilmaydi; DEALLOCATE va pg_prepared_statements"
quiz:
  - q: "Transaction pooling'da ilova autocommit rejimida `SET search_path = tenant_a` bajaradi va keyin so'rov yuboradi. Ba'zan so'rov noto'g'ri tenant ma'lumotini qaytaradi. Sabab?"
    options:
      - "PostgreSQL search_path ni global saqlaydi va hamma sessiyaga ulashadi"
      - "SET va keyingi so'rov turli tranzaksiyada va pooler ularni turli server ulanishiga berishi mumkin; qiymat server ulanishida qolib, keyingi klientga ham o'tishi mumkin"
      - "search_path faqat superuser tomonidan o'zgartiriladi"
      - "Pooler SET buyruqlarini hech qachon serverga yubormaydi"
    answer: 1
    explain: "Transaction rejimida server ulanishi faqat tranzaksiya davomida klientga biriktiriladi. Autocommit SET alohida tranzaksiya: u bir ulanishda bajarilib, keyingi so'rov boshqasiga tushishi, yoki qiymat qolib boshqa klientning so'roviga ta'sir qilishi mumkin. Xavfsiz yo'l: BEGIN ichida SET LOCAL yoki set_config(..., true) (laboratoriyadagi mashq) yoki rol darajasidagi sozlama."
  - q: "Ilova cron ishini bir nusxada ishlatish uchun pg_advisory_lock(42) ishlatadi va transaction pooling ortida COMMIT qiladi. Nima ko'rinadi?"
    options:
      - "Qulf COMMIT bilan avtomatik bo'shaydi"
      - "Pooler qulflarni o'zi kuzatib bo'shatadi"
      - "Qulf server ulanishiga tegishli bo'lib qoladi: tranzaksiyadan keyin ham ushlab turiladi, pooler ulanishni boshqa klientga berganda esa qulf egasi chalkashadi; xavfsiz variant - pg_advisory_xact_lock yoki to'g'ridan-to'g'ri/session rejimdagi ulanish"
      - "Faqat shu klient qulfni qayta ololmaydi, qolgan hammasi ola oladi"
    answer: 2
    explain: "Session-level advisory lock tranzaksiya oxirida bo'shamaydi: laboratoriyada pg_locks da COMMIT dan keyin 1001 qoladi, xact qulfi (1002) esa yo'qoladi. Pooler ulanishni boshqa klientga bersa, qulf yangi klientga 'tegishli' ko'rinadi (advisory lock bir sessiya ichida qayta olinadi), asl klient esa uni qaytarib bo'shata olmaydi. 68-darsdagi xact variant pooler bilan mos."
  - q: "Ilova LISTEN/NOTIFY orqali kanalni tinglaydi. Qaysi ulanish turi to'g'ri?"
    options:
      - "Transaction rejimidagi pooler: LISTEN har tranzaksiyada qayta yuboriladi"
      - "Statement rejimidagi pooler: eng tez"
      - "Hech qanday ulanish: LISTEN replikada ishlaydi"
      - "To'g'ridan-to'g'ri PostgreSQL'ga yoki session rejimidagi ulanish: LISTEN sessiya holati, server ulanishi klientga doimiy biriktirilgan bo'lishi kerak"
    answer: 3
    explain: "LISTEN ro'yxatga olish sessiyaga bog'liq: bildirishnomalar shu server ulanishiga keladi. Transaction yoki statement rejimida ulanish keyingi klientga o'tadi, ro'yxat esa qoladi yoki yo'qoladi. Shuning uchun LISTEN/NOTIFY, kursor bilan uzoq o'qish, replikatsiya ulanishlari pooler'ning transaction rejimidan tashqarida ishlaydi."
  - q: "Transaction pooling'ga o'tgandan keyin ilovada vaqti-vaqti bilan 'prepared statement does not exist' xatosi chiqa boshladi. Eng to'g'ri tahlil qaysi?"
    options:
      - "PostgreSQL prepared statement'larni 5 daqiqadan keyin o'chiradi"
      - "Nomli prepared statement bir server ulanishida tayyorlangan, keyingi bajarish esa boshqa ulanishga tushgan; yechim - drayverda nomli statement'larni o'chirish, protokol darajasidagi prepared statement'ni qo'llaydigan pooler versiyasi/sozlamasi yoki session rejimi"
      - "plan_cache_mode = force_generic_plan xatoni to'g'rilaydi"
      - "Faqat ilovadagi pool hajmini oshirish yordam beradi"
    answer: 1
    explain: "Prepared statement sessiya (server ulanishi) ichida yashaydi va ulashilmaydi (62-dars). Pooler ulanishni almashtirsa, statement topilmaydi. Drayver va pooler birgalikda sozlanadi; PgBouncer'ning yangi versiyalari protokol darajasidagi statement'larni kuzatishi mumkin, aniq imkoniyat va sozlama versiyaga bog'liq va hujjatdan tekshiriladi. plan_cache_mode xatoga aloqasi yo'q."
  - q: "2000 ta klient ulanishi bor, serverda 100 ta ulanish mumkin va pooler pool hajmi 20 ga o'rnatilgan. Mijozlar 'sekin' deyapti, PostgreSQL CPU'si esa bo'sh. Qaysi ko'rsatkichni birinchi ko'rasiz?"
    options:
      - "pg_stat_user_tables.seq_scan"
      - "pg_stat_io.hits"
      - "PgBouncer admin konsolida SHOW POOLS: cl_waiting (navbatda kutayotgan klientlar) va maxwait; kutish pool hajmi yetmasligi yoki uzun tranzaksiyalardan bo'lishi mumkin"
      - "pg_stat_checkpointer.num_timed"
    answer: 2
    explain: "Server bo'sh, klientlar sekin degani: kutish pooler ichida, navbatda. cl_waiting va maxwait buni ko'rsatadi. Sabab: pool hajmi kichik, yoki bir nechta tranzaksiya serverni uzoq band qilmoqda (ochiq tranzaksiya, uzun so'rov). Pool hajmini oshirish oxirgi qadam: avval navbat sababini toping."
  - q: "Rol uchun ALTER ROLE app SET work_mem = '64MB' qilindi. PgBouncer 'app' foydalanuvchisi bilan serverga ulanadi, klientlar ham 'app' bilan keladi. Nima bo'ladi?"
    options:
      - "Sozlama serverga pooler'ning 'app' roli bilan ochilgan ulanishlarda login paytida qo'llanadi; shu ulanishni ishlatadigan har klient shu qiymatni ko'radi, rol bo'yicha farqlash esa pooler foydalanuvchisi bilan belgilanadi"
      - "Sozlama faqat klient ilovasidagi SET buyrug'idan keyin qo'llanadi"
      - "work_mem rol darajasida o'zgarmaydi"
      - "Sozlama pooler konfiguratsiyasidan olinadi"
    answer: 0
    explain: "Rol sozlamalari login paytida, server ulanishi ochilganda qo'llanadi (92-dars). Pooler ulanishni oldindan ochib, ko'p klientga beradi, shuning uchun ularning ko'rgan qiymati serverga ulangan rolga bog'liq. Klientlarni turli sozlamali pool'larga ajratmoqchi bo'lsangiz, ularni turli rollar yoki turli pool'larga ulang."
task:
  title: "Pooler-xavfsiz tenant sozlamasi"
  prompt: |
    Ilova har so'rovdan oldin joriy tenant raqamini `set_tenant(t)` funksiyasi bilan sozlaydi, RLS va view'lar esa uni `current_setting('app.tenant')` orqali o'qiydi (96-darsda). Boshlang'ich funksiya qiymatni `set_config(..., false)` bilan yozadi, ya'ni sessiya darajasida: transaction pooling ortida bu qiymat tranzaksiyadan keyin server ulanishida qoladi va keyingi klientga o'tib ketadi.

    `set_tenant(t integer)` funksiyasini to'g'rilang:

    - qiymat faqat joriy tranzaksiya davomida amal qilsin (COMMIT yoki ROLLBACK dan keyin avvalgi holatga qaytsin);
    - funksiya o'rnatilgan qiymatni `text` sifatida qaytarsin (`set_tenant(5)` -> `'5'`).

    Tekshiruv funksiyani chaqiradi, uning natijasini va tranzaksiyadan keyin `app.tenant` qiymati saqlanmaganini tekshiradi.
  lang: sql
  starter: |
    create function set_tenant(t integer) returns text
    language sql as $$
      select set_config('app.tenant', t::text, false);
    $$;

    select set_tenant(5);
    select coalesce(current_setting('app.tenant', true), '') as after_call;
  solution: |
    create function set_tenant(t integer) returns text
    language sql as $$
      select set_config('app.tenant', t::text, true);
    $$;

    select set_tenant(5);
    select coalesce(current_setting('app.tenant', true), '') as after_call;
  solutionNotes: |
    - `set_config(nom, qiymat, is_local)` ning uchinchi argumenti `true` bo'lsa qiymat `SET LOCAL` kabi faqat joriy tranzaksiya oxirigacha amal qiladi; `false` bo'lsa `SET` kabi sessiya oxirigacha qoladi.
    - Autocommit rejimida har buyruq o'z tranzaksiyasida, shuning uchun `select set_tenant(5)` dan keyingi alohida buyruqda qiymat tiklangan bo'ladi. Ilovada `BEGIN; select set_tenant(5); ... COMMIT;` shaklida ishlatiladi: shu tranzaksiya ichida hamma so'rovlar qiymatni ko'radi.
    - Starterdagi `false` qiymat laboratoriyada ham, real transaction pooling'da ham o'sha server ulanishida qoladi: `after_call` ustuni 5 ko'rsatadi. Yechimdan keyin u bo'sh qator ('') bo'ladi.
    - `current_setting('app.tenant', true)` ikkinchi argument `true` bo'lsa o'rnatilmagan sozlama uchun xato bermaydi, NULL qaytaradi (bir marta o'rnatilib qaytarilgan sozlama uchun esa bo'sh matn).
  checklist:
    - "set_config uchinchi argumenti true (tranzaksiya lokal)"
    - "funksiya o'rnatilgan qiymatni text sifatida qaytaradi"
    - "tranzaksiyadan keyin app.tenant qiymati '5' emas"
    - "funksiya integer qabul qiladi va nomi set_tenant"
---

## Muammo

Servis ko'paydi: 40 ta nusxa, har birining pool'i 5 ta ulanish, jami 200, PostgreSQL'da esa `max_connections = 100`. 1-darsdan bilamiz: limitni ko'tarish xotira va kontekst almashinuvini oshiradi. Yechim klient ulanishlarini serverdagi ulanishlardan ajratish: ularning orasiga pooler qo'yiladi, eng keng tarqalgani PgBouncer. Pooler ham tuzoq: ilova bir hafta yaxshi ishlab, keyin foydalanuvchining so'rovi birdan boshqa mijozning ma'lumotini qaytaradi, `prepared statement does not exist` xatolari paydo bo'ladi yoki cron ishi ikki marta ishlaydi.

Bu xatolarning hammasi bitta sababdan: pooler server ulanishini klientlar orasida ulashadi, PostgreSQL esa sessiya holatini ulanishda saqlaydi. Bu dars PgBouncer rejimlari, ularning chegaralari va ilovani pooler-xavfsiz qilish naqshlarini beradi. 6-darsda pooling g'oyasi berilgan edi; bu yerda amaliyot.

## Asosiy g'oya

PgBouncer klientga PostgreSQL kabi ko'rinadi (u protokolni gapiradi), serverga esa klient kabi. U ikki ulanish to'plamini boshqaradi: klient ulanishlari (ko'p, arzon, pooler ichida) va server ulanishlari (oz, qimmat, PostgreSQL ichidagi backend'lar). Pool'lar odatda (baza, foydalanuvchi) juftligi bo'yicha alohida. Pool rejimi server ulanishi klientga qancha muddatga biriktirilishini belgilaydi:

| Rejim | Server ulanishi qachon qaytadi | Tejash | Sessiya holati |
|---|---|---|---|
| `session` | klient uzilganda | kam | saqlanadi, pooler ulanishni qaytarishda tozalaydi |
| `transaction` | har tranzaksiya tugaganda | yuqori | keyingi klientga o'tishi mumkin |
| `statement` | har buyruqdan keyin | eng yuqori | ko'p buyruqli tranzaksiya mumkin emas |

```mermaid
sequenceDiagram
    participant A as Klient A
    participant P as PgBouncer
    participant S as Server ulanishi S1
    participant B as Klient B
    A->>P: BEGIN
    P->>S: BEGIN (S1 A ga biriktirildi)
    A->>P: UPDATE ... COMMIT
    P->>S: UPDATE ... COMMIT
    Note over P,S: tranzaksiya tugadi, S1 pool'ga qaytdi
    B->>P: SELECT ...
    P->>S: SELECT ... (S1 endi B ga)
```

Sekvenstagi muhim joy: A ning `COMMIT` idan keyin S1 holati o'zgarmasdan B ga o'tadi. Sessiya holati A ning ixtiyori bilan o'zgargan bo'lsa, B uni ko'radi.

### Pooler nima qila oladi

Transaction rejimida pooler `COMMIT` va `ROLLBACK` chegarasini ushlab ulanishni almashtiradi. Session rejimida klient uzilganda ulanishni boshqa klientga berishdan oldin uni sessiya holatidan tozalaydi (odatda `DISCARD ALL`, 6-darsda ko'rsatilgan). Transaction rejimida bunday tozalash default'da qilinmaydi: ulanish tranzaksiya oralig'ida klientlar orasida almashadi, va tozalash qimmat. Aynan shu sababli sessiya holatiga tayanmaslik kerak.

### Nima transaction rejimida buziladi

PgBouncer hujjatidagi "xususiyatlar xaritasi" ning umumiy ma'nosi: sessiya holatiga yoki ulanishning doimiyligiga bog'liq har narsa transaction rejimida kafolatlanmaydi. Ro'yxat:

- sessiya darajasidagi `SET` (va `RESET`): `SET LOCAL` va `set_config(..., true)` tranzaksiya ichida xavfsiz;
- `pg_advisory_lock` (sessiya darajasi) va tranzaksiyadan keyin qoladigan qulflar; xact variant xavfsiz;
- `LISTEN` / `NOTIFY` tinglash;
- `DECLARE ... WITH HOLD` kursor (tranzaksiyadan keyin yashaydi);
- `PREPARE` / `DEALLOCATE` SQL buyruqlari va nomli prepared statement'lar (protokol darajasida ham): pooler ularni kuzatmasa, keyingi bajarish boshqa ulanishga tushadi;
- `ON COMMIT PRESERVE ROWS` temp jadvallar va sessiyaga bog'liq obyektlar;
- `LOAD`, rol sozlamalari (login paytida qo'llanadi) va `SET ROLE` natijasi.

PgBouncer'ning yangi versiyalari protokol darajasidagi nomli prepared statement'larni kuzatish imkoniyatini bergan (sozlama `max_prepared_statements`); bu versiyaga bog'liq imkoniyat, ishlatayotgan versiyangiz hujjatidan tekshiring. SQL darajasidagi `PREPARE` esa baribir sessiyaga bog'liq. Drayver tomonida yechim: nomli statement'larni o'chirish (Prisma'da eski versiyalarda ulanish satriga `pgbouncer=true` parametri kerak edi, 94-darsda) yoki session rejimi.

## Chuqurroq: pool o'lchami, navbat va admin konsol

### Nega kichik pool tezroq

PostgreSQL jarayon modelida (1-dars) parallel faol backend'lar soni CPU yadrolari va disk parallelligidan oshganda, ular bir-birini kutadi: lock, I/O, kontekst almashinuvi. Shuning uchun ish ko'p klient bo'lsa ham, serverda bir vaqtda ishlaydigan so'rovlar soni cheklangan bo'lgani yaxshi: ortiqchasi pooler'dagi navbatda kutadi, bu PostgreSQL ichidagi raqobatdan arzon. Aniq son yo'q: u yuklama va uskunaga bog'liq. Qoida: kichikdan boshlang (server yadrolari sonining bir necha baravari), `cl_waiting` va javob vaqtini kuzating, keyin oshiring.

Hisob qoidasi (6-darsdagi byudjet): serverdagi oddiy ulanishlar `max_connections - superuser_reserved_connections - reserved_connections`, shundan ilova pool'lari yig'indisi (barcha pooler nusxalari, har biri `default_pool_size` ni har (baza, foydalanuvchi) juftligi uchun ishlatadi) va zaxira: migratsiya, monitoring, admin. Default'lar mos ravishda 100, 3 va 0 (6-dars).

### Sozlamalar guruhlari

`pgbouncer.ini` ning asosiy qismlari (nomlar PgBouncer hujjatidan, qiymatlar misol):

```ini
[databases]
orders = host=10.0.0.5 port=5432 dbname=orders

[pgbouncer]
listen_port = 6432
pool_mode = transaction
default_pool_size = 20        ; har (baza, foydalanuvchi) juftligi uchun server ulanishlari
max_client_conn = 2000        ; klient ulanishlari chegarasi
reserve_pool_size = 5         ; navbat cho'zilganda qo'shimcha ulanishlar
query_wait_timeout = 30       ; klient navbatda qancha kuta oladi
server_idle_timeout = 600     ; bo'sh server ulanishi qachon yopiladi
```

Qiymatlar illyustratsiya, ularni o'z yuklamangizda tanlang. Guruhlar: klient chegarasi (`max_client_conn`), pool hajmi (`default_pool_size`, `min_pool_size`, `reserve_pool_size`, `max_db_connections`), vaqt chegaralari (`query_wait_timeout`, `server_idle_timeout`), tozalash (`server_reset_query`) va autentifikatsiya (`auth_type`, `auth_file` yoki `auth_query`). Pooler restart'siz `RELOAD` bilan sozlamani qayta o'qiydi.

### Admin konsol

PgBouncer'ning o'z "pgbouncer" bazasi bor: unga psql bilan ulanib `SHOW POOLS`, `SHOW STATS`, `SHOW CLIENTS`, `SHOW SERVERS` buyruqlari beriladi. `SHOW POOLS` da asosiylari: `cl_active` (hozir ishlayotgan klientlar), `cl_waiting` (server ulanishi kutayotganlar), `sv_active`, `sv_idle` va `maxwait` (eng uzoq kutayotgan klient vaqti). `cl_waiting` qisqa muddatga noldan katta bo'lishi normal. U uzoq vaqt nolga teng bo'lmasa va `maxwait` o'ssa, pool yetmayapti yoki serverni uzoq tranzaksiya band qilib turibdi.

## Misol: sessiya holati tranzaksiyadan keyin qoladi

Laboratoriya bitta sessiya, lekin u transaction pooling xavfining mexanizmini ko'rsatadi: nima `COMMIT` dan keyin qoladi, nima yo'qoladi. Birinchi blok: sozlama va advisory lock.

```pg run
set statement_timeout = '5s';

begin;
set local lock_timeout = '2s';
show lock_timeout;
commit;
show lock_timeout;
show statement_timeout;

select pg_advisory_lock(1001);
begin;
select pg_advisory_xact_lock(1002);
select classid, objid, mode, granted from pg_locks where locktype = 'advisory' order by objid;
commit;
select classid, objid, mode, granted from pg_locks where locktype = 'advisory' order by objid;
select pg_advisory_unlock(1001);
```

```text
 lock_timeout
--------------
 2s
(1 row)

 lock_timeout
--------------
 0
(1 row)

 statement_timeout
-------------------
 5s
(1 row)

 pg_advisory_lock
------------------

(1 row)

 pg_advisory_xact_lock
-----------------------

(1 row)

 classid | objid | mode          | granted
---------+-------+---------------+---------
 0       | 1001  | ExclusiveLock | t
 0       | 1002  | ExclusiveLock | t
(2 rows)

 classid | objid | mode          | granted
---------+-------+---------------+---------
 0       | 1001  | ExclusiveLock | t
(1 row)

 pg_advisory_unlock
--------------------
 t
(1 row)
```

`SET LOCAL lock_timeout` tranzaksiya ichida `2s`, `COMMIT` dan keyin yana 0 (default): tranzaksiya lokal qiymat qoldiq qoldirmaydi. `SET statement_timeout = '5s'` esa sessiya darajasida: tranzaksiyalardan keyin ham `5s`. Transaction pooling'da aynan shu qiymat server ulanishida qolib, boshqa klientning so'roviga ta'sir qiladi. Advisory lock'lar: tranzaksiya ichida ikkala qulf (1001 sessiya, 1002 xact) ko'rinadi, `COMMIT` dan keyin faqat 1001 qoladi. Real pooler'da bu qulf endi klientga emas, server ulanishiga tegishli: ulanish boshqa klientga berilganda qulf ham u bilan ketadi (advisory qulf bir sessiyada qayta olinishi mumkin), asl klient uni bo'shata olmaydi.

Ikkinchi blok: kursor va `set_config` ning ikki rejimi.

```pg run
begin;
declare c_plain cursor for select g from generate_series(1, 3) g;
declare c_hold cursor with hold for select g from generate_series(1, 3) g;
select name, is_holdable from pg_cursors order by name;
commit;
select name, is_holdable from pg_cursors order by name;
close c_hold;

select set_config('app.tenant', '5', false);
begin;
select set_config('app.tenant', '7', true);
select current_setting('app.tenant') as inside_tx;
commit;
select current_setting('app.tenant', true) as after_commit;
```

```text
 name    | is_holdable
---------+-------------
 c_hold  | t
 c_plain | f
(2 rows)

 name   | is_holdable
--------+-------------
 c_hold | t
(1 row)

 set_config
------------
 5
(1 row)

 set_config
------------
 7
(1 row)

 inside_tx
-----------
 7
(1 row)

 after_commit
--------------
 5
(1 row)
```

Oddiy kursor `COMMIT` bilan yopiladi, `WITH HOLD` kursor esa qoladi (`pg_cursors` ko'rsatadi): transaction pooling'da u server ulanishida osilib turadi. `set_config('app.tenant', '5', false)` sessiya qiymatini beradi; tranzaksiya ichida `true` bilan `7` qo'yildi, `COMMIT` dan keyin esa avvalgi `5` qaytdi, ya'ni lokal qiymat "o'zidan oldingi" holatni tiklaydi. Bu RLS bilan tenant ajratishda asosiy pooler-xavfsiz naqsh: tranzaksiya boshida qiymatni `set_config(..., true)` bilan qo'yib, so'rovlarni shu tranzaksiyada bajarish (96-darsda).

### Qaysi yuklama qaysi rejimga mos

Rejim tanlash ilovadagi ulanishdan foydalanish xarakteriga bog'liq. Odatdagi bo'linish:

| Yuklama | Mos rejim | Nega |
|---|---|---|
| Qisqa so'rovli veb-API, har so'rov o'z tranzaksiyasida | `transaction` | server ulanishi faqat so'rov davomida band, tejash eng katta |
| Ilova sessiya holatiga tayanadi (`SET`, temp jadval, sessiya qulflari) | `session` yoki ilovani o'zgartirish | holat ulanish bilan birga yuradi |
| Migratsiya, `pg_dump`, uzoq hisobot | to'g'ridan-to'g'ri ulanish | pooler ularga foyda bermaydi, `lock_timeout` va `statement_timeout` ni o'zi boshqaradi (70-dars) |
| `LISTEN/NOTIFY`, replikatsiya, kursor bilan uzoq o'qish | to'g'ridan-to'g'ri yoki `session` | doimiy ulanish kerak |

Bitta pooler ortida bir nechta bazani turli rejimda ochish mumkin: `[databases]` bo'limida har yozuvga o'z `pool_mode` berish mumkin (PgBouncer hujjatida). Ilovaning ikki qismi (API va hisobot) uchun ikkita alohida nom, ikkita pool bilan ajratish shu sababli oqilona: hisobot uzoq tranzaksiyalari API pool'ini to'sib qo'ymaydi.

Arifmetik misol: API'ning 40 nusxasi, har birida ilova pool'i 5, jami 200 klient ulanishi pooler'ga keladi. Pooler `default_pool_size = 20` bo'lsa, bitta (baza, foydalanuvchi) juftligi uchun serverga ko'pi bilan 20 ulanish ochadi. Qolgan 180 klient so'rovi kerak bo'lganda navbatda turadi, lekin odatda ko'pi bo'sh. Server tomonda `max_connections` 100 bo'lsa, qancha pool'ni ochish mumkinligi shu hisob bilan chiqadi: jami pool'lar yig'indisi zaxiralarni chiqarib tashlagandan keyin qolgan ulanishdan oshmasligi kerak.

### Mashq: pooler-xavfsiz tenant sozlamasi

Starterdagi `set_tenant` qiymatni sessiya darajasida yozadi. Uni tranzaksiya lokal qiling, funksiya esa o'rnatilgan qiymatni qaytarsin.

```pg run
create function set_tenant(t integer) returns text
language sql as $$
  select set_config('app.tenant', t::text, false);
$$;

select set_tenant(5);
select coalesce(current_setting('app.tenant', true), '') as after_call;
```

```pg test
select 'set_tenant(integer) funksiyasi mavjud' as test,
       to_regprocedure('set_tenant(integer)') is not null as ok;
select 'funksiya qiymatni text sifatida qaytaradi' as test,
       set_tenant(5) = '5' as ok;
do $$ begin perform set_tenant(9); end $$;
select 'tranzaksiyadan keyin app.tenant 9 qolmaydi' as test,
       coalesce(current_setting('app.tenant', true), '') <> '9' as ok;
select 'tranzaksiyadan keyin app.tenant 5 qolmaydi' as test,
       coalesce(current_setting('app.tenant', true), '') <> '5' as ok;
select 'qiymat bo''sh yoki o''rnatilmagan' as test,
       coalesce(current_setting('app.tenant', true), '') = '' as ok;
```

## Qachon qo'llamaslik kerak

- Pooler kerak bo'lmagan joyda uni qo'shmang. Bitta ilova, kichik pool (10-20 ulanish), `max_connections` ancha uzoq: pooler qo'shimcha tarmoq qadami va yangi nosozlik nuqtasi beradi. Ilova pool'i o'zi yetarli.
- Sessiya holatiga tayanadigan ilovada transaction rejimini ko'r-ko'rona yoqmang. Avval `SET`, advisory lock, `LISTEN`, temp jadval, `WITH HOLD` kursorni tekshiring. Bunday kod uchun session rejimi yoki ilovani o'zgartirish kerak.
- Statement rejimini ko'p buyruqli tranzaksiyalar uchun ishlatmang: tranzaksiya chegarasi buziladi.
- Pooler PostgreSQL'dagi sekin so'rovni tezlashtirmaydi. Uzun tranzaksiya pooler ichida ham server ulanishini ushlab turadi: pool tez tugaydi (28-dars).
- `LISTEN/NOTIFY`, replikatsiya va uzoq kursor o'qishlari pooler'ning transaction rejimi orqali emas, to'g'ridan-to'g'ri ulanishi kerak.
- Poolerni yagona nosozlik nuqtasiga aylantirmang: kamida ikki nusxa, health check va ulanish qayta urinishlari kerak. Pooler ortida failover (87-dars) ulanishlarning hammasi bir vaqtda qayta o'rnatilishini bildiradi.

## Production'da

- Ulanish byudjetini yozib qo'ying: `max_connections`, zaxira, pooler nusxalari soni, `default_pool_size` va juftliklar soni. Deploy paytida eski va yangi nusxa birga ishlashini hisobga oling.
- Pooler'da `SHOW POOLS` dan `cl_waiting` va `maxwait` ni, PostgreSQL'da `pg_stat_activity` dan `state` bo'yicha ulanishlar sonini va `idle in transaction` ni kuzating (91-dars). Ikkalasi ham tinch bo'lsa, tizim sog'lom.
- Pooler orqali `pg_stat_activity` da barcha ulanishlar pooler manzilidan ko'rinadi. Ilova nomini ko'rish uchun `application_name` ni ulanish satrida bering (pooler qo'llab-quvvatlaydigan startup parametrlari ro'yxatini hujjatdan tekshiring).
- Rol sozlamalari (`ALTER ROLE ... SET`, 92-dars) server ulanishi ochilganda qo'llanadi: pooler foydalanuvchisi bo'yicha. Turli klientlar uchun turli sozlama kerak bo'lsa, ularni turli rollar yoki turli pool'larga ajrating.
- Pooler versiyasini yangilashdan oldin prepared statement va auth sozlamalari o'zgarishini hujjatdan o'qing: bu qismlar versiyadan versiyaga o'zgargan.
- Ilova kodida pooler-xavfsiz naqshlarga o'ting: `BEGIN` ichida `SET LOCAL` yoki `set_config(..., true)`, `pg_advisory_xact_lock`, `ON COMMIT DROP` temp jadvallar.

## Xulosa

- PgBouncer ko'p klient ulanishini oz server ulanishiga yig'adi; rejim server ulanishi klientga qancha muddatga biriktirilishini belgilaydi.
- Transaction rejimida server ulanishi tranzaksiyalar orasida almashadi: sessiya darajasidagi `SET`, advisory lock, `WITH HOLD` kursor, `LISTEN` va nomli prepared statement buziladi.
- Xavfsiz naqshlar tranzaksiya lokal: `SET LOCAL`, `set_config(..., true)`, `pg_advisory_xact_lock`. Laboratoriyada `COMMIT` dan keyin nima qolishi `pg_locks`, `pg_cursors` va `current_setting` bilan ko'rinadi.
- Kichik pool ko'pincha tezroq: ortiqcha klientlar pooler navbatida kutadi; `SHOW POOLS` dagi `cl_waiting` va `maxwait` navbat belgisi.
- Rol sozlamalari login paytida, ya'ni pooler server ulanishini ochganda qo'llanadi.
- PgBouncer'ning aniq default'lari va versiyaga xos imkoniyatlari (prepared statement qo'llab-quvvatlash) hujjatdan tekshirilishi kerak.
- Keyingi dars: Node.js ilovasida pool, tranzaksiya, Prisma va Kysely.
