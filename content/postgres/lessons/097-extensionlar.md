---
n: 97
slug: extensionlar
title: "Extension arxitekturasi va hook'lar"
summary: "Extension - nomlangan, versiyalangan obyektlar to'plami: control fayl, SQL skript va ko'pincha C kutubxona. CREATE EXTENSION skriptni ishga tushiradi va har obyektni pg_depend orqali extension'ga bog'laydi, shuning uchun uni faqat DROP EXTENSION olib tashlaydi. C kodi hook'lar (planner_hook, ExecutorStart_hook, ProcessUtility_hook) orqali server ichiga ulanadi va _PG_init da zanjirga qo'shiladi; pg_stat_statements kabi modullar uchun shared_preload_libraries kerak. Table access method va index access method esa handler funksiya orqali pg_am da ro'yxatdan o'tadi: heap faqat default. Laboratoriyada pg_am, pg_extension, extension obyektlari bog'liqligi va CREATE ACCESS METHOD bilan heap2 ni ko'ramiz."
duration: 55
sources:
  - id: pg-extend
    note: "Packaging Related Objects into an Extension: control fayl (default_version, requires, relocatable, superuser, trusted, module_pathname), SQL skript va yangilash skriptlari, extension obyektlarining DROP EXTENSION bilan olib tashlanishi, extension_control_path; C-tilidagi funksiyalar va _PG_init"
  - id: pg-tableam
    note: "Table Access Method Interface Definition: pg_am dagi yozuv, handler funksiya table_am_handler qaytaradi, TableAmRoutine strukturasi, CREATE ACCESS METHOD ... TYPE TABLE HANDLER, default_table_access_method"
  - id: pg-indexam
    note: "Index Access Method Interface Definition: handler IndexAmRoutine qaytaradi; PostgreSQL 19 da bu struktura statik ajratiladi (release-19 eslatmasi); btree, hash, gist, spgist, gin, brin pg_am da"
quiz:
  - q: "pg_stat_statements ni o'rnatish uchun faqat CREATE EXTENSION pg_stat_statements bajarildi, lekin pg_stat_statements view'i xato bilan ishlamayapti (modul shared_preload_libraries orqali yuklanmagan). Nima yetishmaydi?"
    options:
      - "View'ni o'chirib qayta yaratish: modul birinchi so'rovda o'zi yuklanadi"
      - "Rolga SUPERUSER atributini berib, sessiyani qayta ochish kerak"
      - "`shared_preload_libraries`ga qo'shib, serverni qayta ishga tushirish"
      - "`pg_stat_statements.track`ni `all` qilib, reload berish"
    answer: 2
    explain: "Extension ikki qismdan iborat: SQL obyektlari (CREATE EXTENSION yaratadi) va C kutubxona. Hook o'rnatadigan va umumiy xotira oladigan modul serverni qayta ishga tushirishni talab qiladigan shared_preload_libraries orqali yuklanadi. Qayta ishga tushirishsiz sodir bo'lmaydi."
  - q: "citext extension'i o'rnatilgan. DROP FUNCTION citext_hash(citext) nima beradi?"
    options:
      - "Xato: funksiyani extension talab qiladi, o'rniga `DROP EXTENSION citext` kerak"
      - "Funksiya o'chadi, extension'ning qolgan obyektlari esa ishlayveradi"
      - "Xato: extension obyektlarini hech qanday yo'l bilan o'chirib bo'lmaydi"
      - "Funksiya o'chadi va butun extension ham avtomatik ravishda DROP bo'ladi"
    answer: 0
    explain: "CREATE EXTENSION har obyektni pg_depend da 'e' (extension) turida extension'ga bog'laydi. Bunday obyektni alohida o'chirib bo'lmaydi, laboratoriyada shu xato ko'rindi. Faqat DROP EXTENSION hammasini bir butun olib tashlaydi."
  - q: "Hook nima va ikki extension bitta hook'ni (masalan, ExecutorStart_hook) ishlatsa nima uchun to'qnashmaydi?"
    options:
      - "SQL trigger turi: server ikki extension trigger'ini nomi bo'yicha ketma-ket ishlatadi"
      - "Konfiguratsiya parametri: ikki extension qiymati vergul bilan birlashtiriladi"
      - "Global funksiya ko'rsatkichi: extension oldingisini saqlab, uni ham chaqiradi"
      - "Server bitta hook'ga faqat bitta extension'ni qo'yishga ruxsat beradi"
    answer: 2
    explain: "Hook global ko'rsatkich (planner_hook, ExecutorStart_hook va hokazo). Konvensiya: _PG_init da oldingi qiymatni (prev_...) saqlash va uni chaqirish. pg_stat_statements va auto_explain shu usulda bir vaqtda ishlaydi. Chaqirmaslik zanjirni uzadi va boshqa extension'ni o'chirib qo'yadi."
  - q: "Jadval qaysi table access method bilan saqlanishini katalogdan qanday bilish mumkin?"
    options:
      - "`pg_class.relkind`dagi harfni o'qib, undan metod nomini aniqlash"
      - "`pg_class.relam`ni `pg_am.oid` bilan bog'lab, `amname`ni ko'rish orqali"
      - "`pg_extension.extname`ni jadval `oid`si bilan bog'lab ko'rish"
      - "`pg_stat_user_tables.access_method` ustunini to'g'ridan-to'g'ri o'qish"
    answer: 1
    explain: "pg_class.relam jadval (yoki indeks) uchun access method'ning pg_am dagi OID'ini saqlaydi. Laboratoriyada jadval 'heap' (amtype t), indeks 'btree' (amtype i) bilan chiqdi. default_table_access_method CREATE TABLE da USING berilmaganda qo'llanadi."
  - q: "Jamoa 'o'z storage engine'imiz bo'lsin' deb CREATE ACCESS METHOD fastheap TYPE TABLE HANDLER heap_tableam_handler yozdi. Natija nima va nima uchun bu hali haqiqiy yangi storage emas?"
    options:
      - "Xato: `heap_tableam_handler` band, uni ikkinchi access method'da ishlatib bo'lmaydi"
      - "Yangi, tezroq storage paydo bo'ladi, chunki nomi boshqa metodga alohida kod beriladi"
      - "Server handler'ni tahlil qilib, yangi jadvallarni ustunli saqlashga avtomatik o'tkazadi"
      - "`pg_am`da yangi yozuv paydo bo'ladi, lekin handler heap'niki: xatti-harakat bir xil"
    answer: 3
    explain: "pg_am faqat nom va handler funksiyani saqlaydi, xatti-harakatni handler qaytargan TableAmRoutine belgilaydi. Laboratoriyada heap2 jadvallari heap kabi ishladi; ALTER TABLE ... SET ACCESS METHOD ham ishladi. Bu mexanizmni ko'rsatadi, yangi storage engine'ni emas."
  - q: "Production'da extension'ni PostgreSQL major versiyasiga o'tkazishda eng to'g'ri qadam qaysi?"
    options:
      - "Yangi versiyaga mos paketlarni oldindan tekshirib, `ALTER EXTENSION ... UPDATE` rejalash"
      - "Extension'larni o'chirib, yangi serverda qayta yaratish: ma'lumot ularga bog'liq emas"
      - "Hech narsa qilmaslik: extension serverning qismi va u bilan birga o'zi yangilanadi"
      - "`shared_preload_libraries`ni tozalash: extension'lar yangi versiyaga o'zi moslashadi"
    answer: 0
    explain: "Extension'ning C kutubxonasi har major versiya uchun alohida kompilyatsiya qilinadi; katalogdagi extversion esa ALTER EXTENSION UPDATE bilan yangilanadi (laboratoriyada pg_extension_update_paths yo'lni ko'rsatdi). Extension'ni o'chirib qayta yaratish esa uning turlarini ishlatadigan ustunlarni ham o'chiradi, shuning uchun xavfli (98-darsda batafsil)."
  - q: "PostgreSQL 19 hujjat eslatmalariga ko'ra extension mualliflariga qaysi o'zgarishlar ta'sir qiladi?"
    options:
      - "Hamma planner va executor hook'lari olib tashlanib, o'rniga SQL event trigger'lar keldi"
      - "Table access method interfeysi butunlay almashtirildi: `TableAmRoutine` o'rniga SQL handler keldi"
      - "`get_relation_info_hook` o'rnini `build_simple_rel_hook` oldi, `IndexAmRoutine` statik bo'ldi"
      - "CREATE EXTENSION superuser bilan cheklandi va trusted extension'lar olib tashlandi"
    answer: 2
    explain: "release-19 eslatmasi aynan shularni aytadi: optimizer hook'i almashtirildi va IndexAmRoutines statik ajratiladigan bo'ldi. C-extension mualliflari yangi major versiyaga kodni moslashtirib qayta kompilyatsiya qilishlari kerak; hook imzolari major versiyalar orasida o'zgarishi mumkin."
task:
  title: "Alohida access method va jadvalni unga o'tkazish"
  prompt: |
    Boshlang'ich kod `events` va `audit_log` jadvallarini (ikkalasi default `heap` da) yaratadi.

    `heap2` nomli table access method yarating (`TYPE TABLE`, handler `heap_tableam_handler`) va `audit_log` jadvalini shu method'ga o'tkazing: mavjud qatorlar yo'qolmasin. `events` jadvali `heap` da qolsin va `default_table_access_method` ga tegmang.

    Tekshiruv `pg_am` da `heap2` yozuvi va uning handler'ini, `audit_log` va `events` ning `relam` ini hamda `audit_log` dagi qatorlar soni saqlanganini tekshiradi.
  lang: sql
  starter: |
    create table events (id int primary key, payload text);
    create table audit_log (id int, msg text);
    insert into events select g, 'e' || g from generate_series(1, 5) g;
    insert into audit_log select g, 'm' || g from generate_series(1, 3) g;

    select c.relname, a.amname
    from pg_class c join pg_am a on a.oid = c.relam
    where c.relname in ('events', 'audit_log')
    order by 1;
  solution: |
    create table events (id int primary key, payload text);
    create table audit_log (id int, msg text);
    insert into events select g, 'e' || g from generate_series(1, 5) g;
    insert into audit_log select g, 'm' || g from generate_series(1, 3) g;

    create access method heap2 type table handler heap_tableam_handler;
    alter table audit_log set access method heap2;

    select c.relname, a.amname
    from pg_class c join pg_am a on a.oid = c.relam
    where c.relname in ('events', 'audit_log')
    order by 1;
  solutionNotes: |
    - `pg_am` faqat nom, tur (`amtype = 't'` jadval, `'i'` indeks) va handler funksiyani saqlaydi. Bu yerda handler `heap` ning o'zi, shuning uchun `heap2` jadvallari `heap` kabi ishlaydi: mexanizmni ko'rsatadi, yangi storage emas.
    - `ALTER TABLE ... SET ACCESS METHOD` jadvalni yangi method'ga qayta yozadi (rewrite), qatorlar saqlanadi. Katta jadvalda bu `ACCESS EXCLUSIVE` qulf ushlab turadigan og'ir operatsiya (70-darsdagi migratsiya ehtiyotkorligi).
    - `default_table_access_method` ni o'zgartirmadik: `events` `heap` da qoldi. Sessiya default'i faqat shu sessiyada yangi yaratiladigan jadvallarga ta'sir qiladi.
    - `pg_class.relam` jadval va indeks uchun access method OID'ini saqlaydi; `pg_am.amhandler` esa handler funksiya nomini beradi.
  checklist:
    - "pg_am da heap2 (amtype t, handler heap_tableam_handler) mavjud"
    - "audit_log relam heap2 ga ko'rsatadi"
    - "events heap da qoladi"
    - "audit_log dagi 3 qator saqlanadi"
---

## Muammo

Jamoa ilovasida matn qidiruvi, e-pochta uchun case-insensitive unikallik va so'rovlar statistikasi kerak. Birinchi dasturchi `citext` ni o'rnatdi va ertasi kuni `DROP FUNCTION` bilan "ortiqcha" funksiyani tozalamoqchi bo'lib, "extension talab qiladi" xatosini oldi. Ikkinchisi `pg_stat_statements` ni `CREATE EXTENSION` bilan yaratdi, ammo view ishlamadi: modul `shared_preload_libraries` da yo'q edi. Uchinchisi blogda o'qigan "o'z storage engine'imiz" g'oyasini sinab, `CREATE ACCESS METHOD` yozdi va nima o'zgarganini tushunmadi.

Uchala holatning ildizi bir: extension nima, uning SQL qismi qayerda tugaydi, C qismi serverga qanday ulanadi. Dars shu arxitekturani yig'adi: extension paketi, hook'lar va access method interfeyslari.

## Asosiy g'oya

### Extension nima

**Extension** - bitta nom va versiya ostida paketlangan obyektlar to'plami: funksiyalar, turlar, operatorlar, view'lar, ko'pincha operator class'lar. U kamida ikki fayldan iborat:

- **control fayl** (`citext.control`): `default_version`, `requires` (boshqa extension'larga bog'liqlik), `relocatable`, `superuser`, `trusted`, `module_pathname` kabi parametrlar;
- **SQL skript** (`citext--1.8.sql`): obyektlarni yaratadigan buyruqlar. Versiyadan versiyaga o'tish uchun yangilash skriptlari (`citext--1.7--1.8.sql`) bo'ladi.

C bilan yozilgan extension'lar uchun yana **umumiy kutubxona** (`.so`) bo'ladi: SQL skript funksiyani `LANGUAGE C` bilan shu kutubxonaga bog'laydi. Fayllarni server `extension_control_path` bo'yicha qidiradi (`$system` standart o'rnatish katalogini bildiradi).

`CREATE EXTENSION` skriptni ishga tushiradi va yaratilgan har bir obyektni `pg_depend` da `deptype = 'e'` bilan extension'ga bog'laydi. Natijalar: obyektni alohida `DROP` qilib bo'lmaydi, `DROP EXTENSION` hammasini birdaniga olib tashlaydi, `pg_dump` esa extension obyektlarini alohida emas, faqat `CREATE EXTENSION` buyrug'i sifatida chiqaradi. Katalogda ko'rinish: `pg_extension` (o'rnatilgani, `extversion`), `pg_available_extensions` va `pg_available_extension_versions` (diskda mavjudlari).

`trusted` extension'ni oddiy rol (database'da `CREATE` huquqi bilan) o'rnata oladi; qolganlari uchun superuser kerak. Hujjat ogohlantiradi: extension'ni `trusted` belgilash qo'shimcha ehtiyotkorlikni talab qiladi, chunki skript bootstrap superuser huquqi bilan ishlaydi.

### Hook'lar

PostgreSQL kodi ba'zi nuqtalarda "agar kimdir ro'yxatdan o'tgan bo'lsa, chaqir" deb yozilgan. Bu **hook**: global funksiya ko'rsatkichi, boshlang'ich qiymati `NULL`. Asosiylari:

- `post_parse_analyze_hook`: parse tahlilidan keyin (so'rov identifikatori shu yerda hisoblanadi);
- `planner_hook`: reja tuzishni o'rab oladi;
- `ExecutorStart_hook`, `ExecutorRun_hook`, `ExecutorFinish_hook`, `ExecutorEnd_hook`: ijroning to'rt bosqichi;
- `ProcessUtility_hook`: utility buyruqlar (`CREATE`, `ALTER`, `DROP`, `VACUUM`);
- `shmem_startup_hook`: umumiy xotira ajratilgandan keyin.

Hook'ni extension `_PG_init` funksiyasida o'rnatadi (kutubxona yuklanganda bir marta chaqiriladi). Konvensiya zanjir hosil qiladi:

```c
static planner_hook_type prev_planner_hook = NULL;

void _PG_init(void)
{
    prev_planner_hook = planner_hook;   /* oldingisini saqla */
    planner_hook = my_planner;          /* o'zimizniki */
}

static PlannedStmt *my_planner(Query *parse, ...)
{
    /* o'lchovni boshla */
    if (prev_planner_hook)
        result = prev_planner_hook(parse, ...);
    else
        result = standard_planner(parse, ...);
    /* o'lchovni tugat */
    return result;
}
```

Shu usulda `pg_stat_statements` (u `post_parse_analyze_hook`, `planner_hook`, to'rtta executor hook va `ProcessUtility_hook` ni o'rnatadi) va `auto_explain` (executor hook'lari) bir vaqtda ishlaydi. Oldingi hook'ni chaqirmaslik zanjirni uzadi.

```mermaid
flowchart LR
    SQL["so'rov"] --> PA["post_parse_analyze_hook"]
    PA --> PL["planner_hook"]
    PL --> ES["ExecutorStart_hook"]
    ES --> ER["ExecutorRun_hook"]
    ER --> EF["ExecutorFinish_hook"]
    EF --> EE["ExecutorEnd_hook"]
    U["utility buyruq"] --> PU["ProcessUtility_hook"]
```

### Qachon kutubxona yuklanadi

Faqat SQL funksiyalari bo'lgan C kutubxona birinchi chaqiruvda yuklanadi. Hook o'rnatadigan yoki umumiy xotira oladigan modul esa server boshlanganda yuklanishi kerak: `shared_preload_libraries` (o'zgarishi uchun serverni qayta ishga tushirish, `postmaster` konteksti). `session_preload_libraries` har yangi ulanishda yuklaydi (superuser), `local_preload_libraries` esa oddiy rolga ruxsat etilgan kutubxonalarni beradi, `LOAD` buyrug'i joriy sessiyaga yuklaydi.

### Access method'lar

Extension faqat funksiya qo'shmaydi: u saqlash va indekslash mexanizmini ham qo'sha oladi. `pg_am` katalogi ikki turni saqlaydi: `amtype = 'i'` (indeks: `btree`, `hash`, `gist`, `spgist`, `gin`, `brin`) va `amtype = 't'` (table access method: `heap`). Yozuv faqat nom va **handler funksiya**ni saqlaydi. Table AM handler `table_am_handler` qaytaradi, ichida `TableAmRoutine` strukturasi turadi: qatorlarni skanerlash, qo'shish, o'zgartirish, vacuum uchun yuzlab callback'lar. Index AM handler `IndexAmRoutine` qaytaradi (36-darsda batafsil). Jadval qaysi method'da ekani `pg_class.relam` da; `CREATE TABLE ... USING nom` yoki `default_table_access_method` parametri tanlaydi.

## Chuqurroq: nimani nima ta'minlaydi

- **Versiyalash.** `ALTER EXTENSION nom UPDATE` `pg_extension.extversion` ni oshiradi va kerakli yangilash skriptlari zanjirini ishga tushiradi; yo'lni `pg_extension_update_paths` ko'rsatadi. Extension'ning SQL qismi dump orqali ko'chadi, C qismi esa har serverga alohida o'rnatilishi kerak.
- **Konfiguratsiya jadvallari.** Extension o'z jadvalini `pg_extension_config_dump` bilan belgilasa, uning ma'lumoti dump'ga tushadi, aks holda faqat obyekt ta'rifi.
- **Relocatable.** `relocatable = true` bo'lsa `ALTER EXTENSION ... SET SCHEMA` bilan sxemadan sxemaga ko'chadi; qolganlarida sxema o'rnatish paytida belgilanadi.
- **Zanjir qoidasi.** Hook'ning imzosi major versiyalar orasida o'zgaradi. PostgreSQL 19 eslatmalarida optimizer hook'i `get_relation_info_hook` olib tashlandi va o'rniga `build_simple_rel_hook` qo'shildi; shu sababli C extension har major versiyaga moslab qayta kompilyatsiya qilinadi.
- **Index AM o'zgarishi.** PostgreSQL 19 da index access method handler'lari dinamik ajratilgan o'rniga statik `IndexAmRoutine` strukturasini qaytaradi (release-19 eslatmasi).
- **Yangi contrib modullari.** Shu versiyada contrib'ga `pg_plan_advice` (planner qarorlarini barqarorlashtirish va boshqarish) va `pg_stash_advice` (so'rov identifikatori bo'yicha maslahat) qo'shildi: ikkalasi ham hook'lar ustida ishlaydigan extension'larning namunasi.
- **Katalogdagi o'rni.** Handler funksiya extension skriptida yaratiladi va `CREATE ACCESS METHOD` ham shu skriptdan chaqiriladi, shuning uchun access method ham extension obyekti sifatida bog'lanadi va extension bilan birga olib tashlanadi.

## Misol: extension va access method'larni katalogdan o'qish

Birinchi blok: `pg_am` yozuvlari va diskda mavjud extension'lar. Bu laboratoriya serverida mavjud extension'lar ro'yxati qisqa; o'z serveringizda uzunroq bo'ladi.

```pg run
select amname, amtype, amhandler from pg_am order by amtype, amname;
select name, default_version from pg_available_extensions order by name limit 30;
```

```text
 amname | amtype | amhandler
--------+--------+----------------------
 brin   | i      | brinhandler
 btree  | i      | bthandler
 gin    | i      | ginhandler
 gist   | i      | gisthandler
 hash   | i      | hashhandler
 spgist | i      | spghandler
 heap   | t      | heap_tableam_handler
(7 rows)

 name    | default_version
---------+-----------------
 plpgsql | 1.0
(1 row)
```

`pg_am` da oltita indeks method'i va bitta table method'i: `heap`. Handler funksiyalari `bthandler`, `heap_tableam_handler` kabi nomlanadi. Bu laboratoriyada `pg_available_extensions` faqat `plpgsql` ni ko'rsatdi; haqiqiy serverda `CREATE EXTENSION` uchun mavjud paketlar bu ro'yxatda turadi.

Ikkinchi blok: `citext` o'rnatiladi, katalogdagi iz tekshiriladi va extension obyektini o'chirishga urinish ko'rsatiladi.

```pg run
create extension citext;
select extname, extversion, extrelocatable from pg_extension order by 1;
create table u (email citext primary key);
insert into u values ('Ali@x.com');
select * from u where email = 'ali@x.com';
select count(*) as extension_objects from pg_depend
where refclassid = 'pg_extension'::regclass
  and refobjid = (select oid from pg_extension where extname = 'citext');
drop function citext_hash(citext);
```

```text
 extname | extversion | extrelocatable
---------+------------+----------------
 citext  | 1.8        | t
 plpgsql | 1.0        | f
(2 rows)

 email
-----------
 Ali@x.com
(1 row)

 extension_objects
-------------------
 89
(1 row)

ERROR: cannot drop function citext_hash(citext) because extension citext requires it
HINT: You can drop extension citext instead.
```

`pg_extension` da `citext` va `plpgsql` turibdi. `citext` ustuni `'ali@x.com'` bilan `'Ali@x.com'` ni teng deb topdi: extension'ning turi va operatorlari ishladi. `pg_depend` da `citext` ga bog'langan obyektlar soni shu laboratoriyadagi `citext` versiyasi uchun ko'rsatilgan (boshqa versiyada boshqacha bo'lishi mumkin). Oxirgi buyruq `citext_hash` ni o'chirishga urindi va server rad etdi, o'rniga `DROP EXTENSION citext` ni tavsiya qildi.

Uchinchi blok: `CREATE ACCESS METHOD` mexanizmi. Handler sifatida `heap` ning o'zini ishlatamiz, shuning uchun xatti-harakat o'zgarmaydi, lekin katalogdagi ro'yxatdan o'tish aniq ko'rinadi.

```pg run
create access method heap2 type table handler heap_tableam_handler;
select amname, amtype, amhandler from pg_am where amname = 'heap2';
create table a (id int) using heap2;
set default_table_access_method = heap2;
create table b (id int);
select c.relname, am.amname from pg_class c join pg_am am on am.oid = c.relam where c.relname in ('a', 'b') order by 1;
drop access method heap2;
```

```text
 amname | amtype | amhandler
--------+--------+----------------------
 heap2  | t      | heap_tableam_handler
(1 row)

 relname | amname
---------+--------
 a       | heap2
 b       | heap2
(2 rows)

ERROR: cannot drop access method heap2 because other objects depend on it
DETAIL: table a depends on access method heap2
table b depends on access method heap2
HINT: Use DROP ... CASCADE to drop the dependent objects too.
```

`CREATE ACCESS METHOD` `pg_am` ga yozuv qo'shdi (`amtype = t`, handler `heap_tableam_handler`). Jadval `a` `USING heap2` bilan, `b` esa sessiya default'i tufayli `heap2` da yaratildi. `DROP ACCESS METHOD` bog'liq jadvallar borligi uchun rad etildi: access method'dan foydalanayotgan jadval bor ekan, uni o'chirib bo'lmaydi (`CASCADE` jadvallarni ham o'chirardi).

Qolgan sozlamalar: kutubxonalarni yuklash parametrlari va yangilash yo'li.

```pg run
create extension citext;
select name, setting, context from pg_settings
where name in ('shared_preload_libraries', 'session_preload_libraries', 'local_preload_libraries', 'dynamic_library_path', 'extension_control_path')
order by 1;
select * from pg_extension_update_paths('citext') limit 3;
```

```text
 name                      | setting | context
---------------------------+---------+------------
 dynamic_library_path      | $libdir | superuser
 extension_control_path    | $system | superuser
 local_preload_libraries   |         | user
 session_preload_libraries |         | superuser
 shared_preload_libraries  |         | postmaster
(5 rows)

 source | target | path
--------+--------+--------------------
 1.0    | 1.1    | 1.0--1.1
 1.0    | 1.2    | 1.0--1.1--1.2
 1.0    | 1.3    | 1.0--1.1--1.2--1.3
(3 rows)
```

`shared_preload_libraries` konteksti `postmaster`: o'zgarishi uchun qayta ishga tushirish kerak. `session_preload_libraries` superuser, `local_preload_libraries` oddiy rol uchun. `extension_control_path` qiymati `$system`. `pg_extension_update_paths` `citext` ning eski versiyalaridan yangilash yo'lini ko'rsatadi: `1.0` dan `1.3` gacha zanjir `1.0--1.1--1.2--1.3`.

### Mashq: alohida access method va jadvalni unga o'tkazish

Starter ikki jadval yaratadi, ikkalasi `heap` da. `heap2` method'ini yarating va `audit_log` ni unga o'tkazing, `events` esa `heap` da qolsin.

```pg run
create table events (id int primary key, payload text);
create table audit_log (id int, msg text);
insert into events select g, 'e' || g from generate_series(1, 5) g;
insert into audit_log select g, 'm' || g from generate_series(1, 3) g;

select c.relname, a.amname
from pg_class c join pg_am a on a.oid = c.relam
where c.relname in ('events', 'audit_log')
order by 1;
```

```pg test
select 'pg_am da heap2 (jadval turi, heap handler) mavjud' as test,
       exists (select 1 from pg_am where amname = 'heap2' and amtype = 't' and amhandler::text = 'heap_tableam_handler') as ok;
select 'audit_log heap2 da' as test,
       (select a.amname from pg_class c join pg_am a on a.oid = c.relam where c.relname = 'audit_log') = 'heap2' as ok;
select 'events heap da qoldi' as test,
       (select a.amname from pg_class c join pg_am a on a.oid = c.relam where c.relname = 'events') = 'heap' as ok;
select 'audit_log qatorlari saqlandi' as test,
       (select count(*) from audit_log) = 3 as ok;
```

## Qachon qo'llamaslik kerak

- Har muammoga extension qo'shmang. Har extension yangilanish yuki, major versiyada moslik xavfi va xavfsizlik yuzasi: avval o'rnatilgan imkoniyatlar (turlar, `CHECK`, indeks turlari) yetadimi, shuni tekshiring.
- `trusted` bo'lmagan extension'ni oddiy rolga o'rnatishga ruxsat bermang va noma'lum manbadagi `.so` ni serverga qo'ymang: C kodi server jarayonida to'liq huquq bilan ishlaydi, bitta xato butun serverni yiqitadi.
- Hook yozish kerak bo'lmasa yozmang. Ko'p vazifa uchun trigger, event trigger, logical decoding yoki tashqi jarayon yetadi. Hook'ning imzosi major versiyada o'zgaradi (19 da `get_relation_info_hook` misoli).
- Table access method'ni "tezlik" uchun o'zgartirmang: hozirgi muhitda deyarli hamma jadval `heap` da, va boshqa method'ning vacuum, replikatsiya va WAL qo'llab-quvvatlashi alohida tekshiruv talab qiladi. Laboratoriyadagi `heap2` faqat mexanizm namunasi.
- Managed xizmatda (bulut) ruxsat etilgan extension ro'yxati cheklangan: arxitekturani shu ro'yxat asosida rejalashtiring, o'z `.so` ni o'rnatish odatda mumkin emas.

## Production'da

- O'rnatilgan extension'lar: `select extname, extversion from pg_extension`. Mavjud yangilanish: `pg_available_extension_versions` va `default_version` ni `extversion` bilan solishtiring.
- `shared_preload_libraries` ni o'zgartirish rejalashtirilgan qayta ishga tushirishni talab qiladi: ro'yxatni muhitlar orasida bir xil saqlang va noto'g'ri nom serverni ishga tushirmasligini oldindan staging'da tekshiring.
- Major upgrade rejasiga extension'larni kiriting: yangi serverda har bir extension paketi o'rnatilgan va versiyasi mos bo'lishi shart (98-dars). `pg_upgrade` extension'ni `CREATE EXTENSION` sifatida qayta yaratadi, C kutubxonasini esa o'zingiz o'rnatasiz.
- Hook ishlatadigan modullar (`pg_stat_statements`, `auto_explain`) ni kuzating: ular har so'rovga qo'shimcha ish qo'shadi (91-dars, 64-dars).
- Extension obyektini qo'lda o'zgartirmang: keyingi `ALTER EXTENSION UPDATE` uni qayta yozishi mumkin. Moslashtirish kerak bo'lsa, o'z sxemangizda wrapper qo'ying.
- `pg_dump` extension'ni faqat nomi va sxemasi bilan eslab qoladi: tiklanadigan serverda extension paketi oldindan o'rnatilgan bo'lishi kerak (79-dars).

## Xulosa

- Extension - control fayl, SQL skript va (ko'pincha) C kutubxonadan iborat nomlangan, versiyalangan paket; `CREATE EXTENSION` obyektlarni `pg_depend` da unga bog'laydi, shuning uchun ularni faqat `DROP EXTENSION` olib tashlaydi.
- Hook - server ichidagi global funksiya ko'rsatkichi; extension uni `_PG_init` da o'rnatadi va oldingisini chaqirib zanjir hosil qiladi. Hook o'rnatuvchi modul `shared_preload_libraries` va qayta ishga tushirishni talab qiladi.
- `pg_am` indeks va table access method'larni nom va handler funksiya bilan saqlaydi; jadvalning method'i `pg_class.relam` da, default'ni `default_table_access_method` beradi.
- `CREATE ACCESS METHOD` ro'yxatdan o'tkazadi, xatti-harakatni esa handler qaytargan struktura (`TableAmRoutine`, `IndexAmRoutine`) belgilaydi.
- PostgreSQL 19 da `get_relation_info_hook` o'rniga `build_simple_rel_hook` keldi va index AM handler'lari statik struktura qaytaradi: C extension har major versiyada qayta kompilyatsiya qilinadi.
- Keyingi dars: major versiya upgrade, `pg_upgrade` va logical replication orqali.
