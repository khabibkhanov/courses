---
n: 70
slug: ddl-migratsiya
title: "DDL va qulflar: migratsiyani xavfsiz qilish (lock_timeout, lock queue)"
summary: "Migratsiya nega ishlab turgan tizimni to'xtatadi: ALTER TABLE ACCESS EXCLUSIVE qulfini kutayotganda lock queue'dagi keyingi oddiy SELECT'larni ham to'sadi. Qulf darajasi va ushlab turish vaqtini ajratish, table rewrite qachon bo'lishi, NOT VALID va VALIDATE CONSTRAINT, CREATE INDEX CONCURRENTLY, DETACH PARTITION CONCURRENTLY, lock_timeout bilan qisqa urinish va qayta urinish naqshi, pg_blocking_pids bilan navbatni tekshirish."
duration: 55
sources:
  - id: pg-locks
    note: "Explicit Locking, 'Table-Level Locks': ACCESS EXCLUSIVE faqat oddiy SELECT'ni ham to'sadigan rejim, LOCK TABLE NOWAIT, qulflar tranzaksiya oxirigacha ushlanishi. Navbat tartibi qoidasi manba kodidagi lmgr README bilan birga olingan"
  - id: pg-monitoring-locks
    note: "Viewing Locks: pg_locks ustunlari (granted, fastpath, relation), kutayotgan va ushlab turgan jarayonlarni ajratish. pg_blocking_pids hard va soft block farqi pg_stat_activity funksiyalari hujjatidan tekshirilgan"
  - id: rogov
    note: "Kitobning qulflar bo'limi (PostgreSQL 14 bo'yicha) fon sifatida; darsdagi har bir fakt PostgreSQL 19 hujjati (alter_table.sgml, create_index.sgml, config.sgml) va laboratoriya natijasi bilan qayta tekshirilgan"
quiz:
  - q: "Sessiya A uzoq `SELECT` ni tugatmagan (ACCESS SHARE ushlaydi). Sessiya B `ALTER TABLE orders ADD COLUMN note text` bajaryapti va kutmoqda. Endi sessiya C oddiy `SELECT * FROM orders WHERE id = 1` yubordi. C bilan nima bo'ladi?"
    options:
      - "Darhol bajariladi: ACCESS SHARE ACCESS SHARE bilan to'qnashmaydi va A ham shuni ushlab turibdi"
      - "B ning ortidan navbatda kutadi: B dan oldin kelgan to'qnashuvchi so'rov bor, lock manager so'rovlarni kelish tartibida beradi"
      - "Xato bilan tugaydi: ALTER TABLE kutayotganda jadvalga yangi so'rov qabul qilinmaydi"
      - "B ni bekor qiladi, chunki o'qish yozishdan ustun"
    answer: 1
    explain: "README qoidasi: so'rov navbatda o'zidan oldin turgan to'qnashuvchi so'rovdan o'tib ketmaydi. C ning ACCESS SHARE'i A bilan to'qnashmaydi, lekin B ning ACCESS EXCLUSIVE so'rovi bilan to'qnashadi va B ortida turadi. Natijada bitta uzoq so'rov va bitta ALTER butun jadvalni to'xtatadi."
  - q: "100 million qatorli jadvalga `ALTER TABLE events ADD COLUMN status text DEFAULT 'new'` bajariladi. Nimani kutish kerak?"
    options:
      - "Jadval to'liq qayta yoziladi, shuning uchun soatlab ACCESS EXCLUSIVE ushlanadi"
      - "Qulf SHARE UPDATE EXCLUSIVE bo'ladi, shuning uchun yozuvlar to'xtamaydi"
      - "Hech qanday qulf olinmaydi: ustun qo'shish katalogga yozuv xolos"
      - "Qayta yozish bo'lmaydi (o'zgarmas default katalogda saqlanadi), lekin buyruq baribir qisqa vaqtga ACCESS EXCLUSIVE oladi va uni olish uchun navbatda kutishi mumkin"
    answer: 3
    explain: "Hujjat: o'zgarmas (non-volatile) default da qiymat metadata'da saqlanadi va jadval qayta yozilmaydi. Lekin ADD COLUMN ACCESS EXCLUSIVE oladi: ushlab turish vaqti bir zumda, xavf esa uni olish uchun lock queue'da kutish. Laboratoriyada ham har ikki ADD COLUMN AccessExclusiveLock ko'rsatadi, relfilenode esa constant default da o'zgarmaydi."
  - q: "CHECK cheklovi `NOT VALID` bilan qo'shildi va commit qilindi. Keyingi `ALTER TABLE ... VALIDATE CONSTRAINT` qaysi jadval qulfini oladi va yozuvlarga ta'siri qanday?"
    options:
      - "SHARE UPDATE EXCLUSIVE: mavjud qatorlar tekshiriladi, lekin parallel INSERT/UPDATE/DELETE to'xtamaydi"
      - "ACCESS EXCLUSIVE: tekshirish davomida jadval umuman yopiladi"
      - "SHARE: yozuvlar kutadi, o'qishlar ishlayveradi"
      - "Hech qanday qulf: tekshirish faqat snapshot bilan ishlaydi"
    answer: 0
    explain: "Hujjat: validatsiya SHARE UPDATE EXCLUSIVE oladi, chunki boshqa tranzaksiyalar yangi va o'zgargan qatorlar uchun cheklovni allaqachon majburlaydi, faqat eski qatorlarni tekshirish qoladi (tashqi kalitda mos jadvalda ROW SHARE ham). Laboratoriyada payments uchun ShareUpdateExclusiveLock ko'rinadi."
  - q: "Migratsiya sessiyasida `SET lock_timeout = '2s'` qo'yilgan. `ALTER TABLE` uzoq tranzaksiya ortida navbatda 2 soniya kutdi. Nima bo'ladi?"
    options:
      - "ALTER davom etadi, 2 soniya faqat log'ga yoziladigan ogohlantirish chegarasi"
      - "Uzoq tranzaksiya bekor qilinadi va ALTER qulfni oladi"
      - "ALTER `canceling statement due to lock timeout` (SQLSTATE 55P03) bilan bekor qilinadi, navbatdagi boshqa so'rovlar yo'lini topadi, migratsiya esa keyinroq qayta uriniladi"
      - "ALTER NOWAIT rejimiga o'tadi va keyingi jadvalga tegmasdan davom etadi"
    answer: 2
    explain: "lock_timeout faqat qulf kutish vaqtini cheklaydi va har qulf olish urinishiga alohida qo'llanadi. Chegara tugagach so'rov xato bilan bekor qilinadi (55P03), shundan so'ng B navbatdan chiqadi va uning ortida turganlar ishlay boshlaydi. Qayta urinishni ilova yoki migratsiya skripti qiladi."
  - q: "`CREATE INDEX CONCURRENTLY` deadlock yoki unique buzilishi sababli xato berdi. Jadvalda nima qoldi va nima qilish kerak?"
    options:
      - "`INVALID` deb belgilangan indeks qoladi: u so'rovlarda ishlatilmaydi, lekin yangilanishlarga yuk beradi; uni `DROP INDEX` qilib qayta urinish (yoki `REINDEX INDEX CONCURRENTLY`) kerak"
      - "Hech narsa qolmaydi: xato bo'lsa hamma narsa avtomatik bekor qilinadi"
      - "Yarim tayyor indeks qoladi va so'rovlarda ishlatiladi, shuning uchun natijalar noto'g'ri chiqadi"
      - "Jadval ACCESS EXCLUSIVE bilan qulflanib qoladi"
    answer: 0
    explain: "CONCURRENTLY bir nechta tranzaksiyada ishlaydi (indeks katalogga INVALID sifatida kiritiladi, so'ng ikkita skan), shuning uchun xatoda yarim tayyor indeks qoladi. Hujjat: u so'rovlar uchun e'tiborga olinmaydi, lekin yangilash yukini oshiradi; tavsiya: o'chirib qayta urinish. U tranzaksiya blokida ishlamaydi."
  - q: "500 million qatorli jadvalda ustunga `SET NOT NULL` ni uzoq bloklamasdan qo'yish kerak. Hujjatga ko'ra qaysi yo'l skanni qisqartiradi?"
    options:
      - "`SET NOT NULL` ni `lock_timeout = 0` bilan ishga tushirish: skan tezlashadi"
      - "Avval `CHECK (col IS NOT NULL)` ni `NOT VALID` qo'shib, keyin `VALIDATE CONSTRAINT` qilish: valid CHECK borligi `SET NOT NULL` dagi jadval skanini o'tkazib yuboradi"
      - "Ustunni o'chirib, NOT NULL bilan qayta yaratish"
      - "`SET NOT NULL` ni `CONCURRENTLY` bilan ishlatish"
    answer: 1
    explain: "alter_table.sgml: odatda SET NOT NULL butun jadvalni skanlaydi, lekin NULL bo'lishi mumkin emasligini isbotlaydigan valid CHECK bo'lsa, skan o'tkazib yuboriladi. Qimmat tekshiruv (VALIDATE) SHARE UPDATE EXCLUSIVE ostida bajariladi, ACCESS EXCLUSIVE ostidagi qadam esa qisqa. SET NOT NULL uchun CONCURRENTLY varianti yo'q."
  - q: "Quyidagilardan qaysi biri migratsiya paytida lock queue ning to'xtash xavfini kamaytiradi?"
    options:
      - "Migratsiyani tranzaksiya ichida katta paket qilib birlashtirish: ko'p DDL bitta qulf olish urinishida"
      - "Migratsiyani eng gavjum soatda ishga tushirish: tez tugaydi"
      - "`deadlock_timeout` ni 1 soatga oshirish"
      - "Qisqa `lock_timeout` bilan qulfga urinish, xatoda biroz kutib qayta urinish, hamda oldin uzoq tranzaksiyalarni (`idle in transaction` ham) tekshirish"
    answer: 3
    explain: "Xavf qulfni ushlab turish vaqtida emas, uni olish uchun kutishda. Qisqa lock_timeout kutishni cheklaydi, qayta urinish esa uzoq tranzaksiya tugagach muvaffaqiyatga olib keladi. Bitta tranzaksiyada ko'p DDL qulflarni oxirigacha ushlab turadi, deadlock_timeout esa navbat to'xtashiga aloqasiz."
task:
  title: "Cheklovni bloklamasdan qo'shish"
  prompt: |
    `invoices` jadvaliga `amount > 0` cheklovini qo'shish kerak. Starter buni bitta `ALTER TABLE ... ADD CONSTRAINT` bilan qiladi: jadval skanlanishi davomida ACCESS EXCLUSIVE ushlanadi. `answer` jadvali uch narsani yozadi: cheklov qo'shilgan zahoti u tekshirilganmi (`added_valid`), tekshirish paytida jadvalda qaysi qulf rejimlari ushlangan (`validate_mode`) va oxirgi holatda cheklov tekshirilganmi (`validated`).

    Starter'ni ikki bosqichga bo'ling. Birinchi tranzaksiyada cheklov `NOT VALID` bilan qo'shilsin va `commit` qilinsin (`added_valid` shu paytda yoziladi). Ikkinchi, alohida tranzaksiyada `VALIDATE CONSTRAINT` bajarilsin, `validate_mode` va `validated` shu tranzaksiyada yoziladi.

    Tekshiruv: `answer` da bitta qator, `added_valid = false`, `validate_mode = 'ShareUpdateExclusiveLock'`, `validated = true` va `pg_constraint` da cheklov valid.
  lang: sql
  starter: |
    create table invoices (id int primary key, amount numeric not null);
    insert into invoices select g, g from generate_series(1, 100) g;

    create table answer (added_valid boolean, validate_mode text, validated boolean);

    begin;
    alter table invoices add constraint amount_positive check (amount > 0);
    insert into answer (added_valid)
    select convalidated from pg_constraint where conname = 'amount_positive';
    update answer set validate_mode = (
      select string_agg(mode, ', ' order by mode) from pg_locks
      where pid = pg_backend_pid() and locktype = 'relation' and relation = 'invoices'::regclass
    );
    update answer set validated = (
      select convalidated from pg_constraint where conname = 'amount_positive'
    );
    commit;

    select * from answer;
  solution: |
    create table invoices (id int primary key, amount numeric not null);
    insert into invoices select g, g from generate_series(1, 100) g;

    create table answer (added_valid boolean, validate_mode text, validated boolean);

    begin;
    alter table invoices add constraint amount_positive check (amount > 0) not valid;
    insert into answer (added_valid)
    select convalidated from pg_constraint where conname = 'amount_positive';
    commit;

    begin;
    alter table invoices validate constraint amount_positive;
    update answer set validate_mode = (
      select string_agg(mode, ', ' order by mode) from pg_locks
      where pid = pg_backend_pid() and locktype = 'relation' and relation = 'invoices'::regclass
    );
    update answer set validated = (
      select convalidated from pg_constraint where conname = 'amount_positive'
    );
    commit;

    select * from answer;
  solutionNotes: |
    - `ADD CONSTRAINT ... NOT VALID` skanlamaydi: u mavjud qatorlarni tekshirmaydi, faqat yangi va o'zgargan qatorlar uchun cheklovni yoqadi va darhol commit qilinadi. Qulf hamon ACCESS EXCLUSIVE, lekin bir zumda.
    - Alohida tranzaksiyada `VALIDATE CONSTRAINT` eski qatorlarni tekshiradi. Bu qadam faqat SHARE UPDATE EXCLUSIVE oladi, shuning uchun parallel yozuvlar to'xtamaydi.
    - Ikki qadamni bitta tranzaksiyaga birlashtirish ma'nosiz: ACCESS EXCLUSIVE tranzaksiya oxirigacha ushlanib qolardi va validatsiya ham uning ostida o'tardi. Shu sababli `commit` qadamlar orasida.
    - `validate_mode` ni validatsiya tranzaksiyasi ichida o'qiymiz: shu yerda faqat ShareUpdateExclusiveLock ko'rinadi.
  checklist:
    - "Cheklov birinchi tranzaksiyada NOT VALID bilan qo'shilgan va commit qilingan"
    - "VALIDATE CONSTRAINT alohida tranzaksiyada bajarilgan"
    - "added_valid = false, validate_mode = ShareUpdateExclusiveLock, validated = true"
    - "pg_constraint da amount_positive valid"
---

## Muammo

Dushanba ertalab, eng gavjum soat. Jamoa kichik migratsiya chiqaradi: `ALTER TABLE orders ADD COLUMN note text`. Staging'da u 20 millisekund oldi. Productionda buyruq ishga tushdi va yarim daqiqadan keyin monitoringda `orders` ga hamma so'rovlar kutayotgani ko'rinadi: sayt javob bermayapti, ulanishlar pooldan tugayapti. Migratsiya o'zi hech narsa qilmagan, u shunchaki kutgan.

Sabab: kimdir bir necha daqiqa oldin hisobot uchun uzoq `SELECT` ochgan edi va u hali tugamagan. `ADD COLUMN` jadvalga `ACCESS EXCLUSIVE` qulfini so'raydi (65-dars), uzoq `SELECT` ning `ACCESS SHARE` qulfi esa tugamaguncha bu qulf berilmaydi. Hammasidan yomoni: ALTER kutayotgan paytda uning ortidagi har bir oddiy `SELECT` ham to'xtaydi. Bu darsda shu zanjirni (lock queue) va undan saqlanish usullarini ko'ramiz: qaysi DDL qancha ushlaydi, qachon jadval qayta yoziladi, buyruqni qanday bo'lak-bo'lak xavfsiz qilish va `lock_timeout` bilan.

## Asosiy g'oya

### Ikki o'lchov: qulf darajasi va vaqt

DDL xavfi ikki narsadan iborat va ularni aralashtirmaslik kerak. Birinchisi, qulf darajasi: buyruq jadvalga qaysi rejimni so'raydi. Ikkinchisi, ushlab turish vaqti: qulf olingandan keyin buyruq qancha ishlaydi. Metadata-only `ADD COLUMN` ning vaqti nolga yaqin, lekin darajasi eng yuqori. Cheklovni tekshirish yoki jadvalni qayta yozish esa vaqt jihatidan og'ir. Xavfsiz migratsiya ikkala o'lchovni kamaytiradi: qulfni qisqa ushlaydi va uni olish uchun uzoq kutmaydi.

### Lock queue: kutayotgan ALTER hammani to'sadi

Lock manager to'qnashuvchi so'rovlarni kelish tartibida beradi (65-darsda ko'rgan qoida): navbatda o'zidan oldin to'qnashuvchi so'rov turgan bo'lsa, yangi so'rov undan o'tib ketmaydi. Shu qoida quyidagi zanjirni beradi.

| Vaqt | Sessiya A | Sessiya B | Sessiya C |
|---|---|---|---|
| 1 | `BEGIN; SELECT count(*) FROM orders;` uzoq, `ACCESS SHARE` ushlaydi | | |
| 2 | | `ALTER TABLE orders ADD COLUMN note text;` `ACCESS EXCLUSIVE` kerak, A tufayli kutadi | |
| 3 | | | `SELECT * FROM orders WHERE id = 1;` A bilan to'qnashmaydi, lekin B ning so'rovi bilan to'qnashadi va B ortida kutadi |
| 4 | `COMMIT` | qulfni oladi, ustunni qo'shadi, commit | endi davom etadi |

3-qadam muhim: C ning so'rovi o'zi hech kimga xalaqit bermaydi, ammo ALTER navbatda turgani uchun bloklanadi. Ya'ni uzoq tranzaksiya A va navbatda turgan B jadvalni to'liq to'xtatadi. Bu holat "DDL bir zumda tugaydi" degan fikrni yo'qqa chiqaradi: xavf buyruqning o'zida emas, uni boshlash uchun kutishda.

Navbatni ko'rish `pg_blocking_pids()` bilan mumkin. U hard va soft bloklarni ajratib ko'rsatadi: C ni B soft block qiladi (B hali qulfni olmagan, lekin navbatda oldin turibdi), B ni esa A hard block qiladi (A qulfni haqiqatda ushlab turibdi).

```sql
select pid, pg_blocking_pids(pid) as blocked_by, wait_event_type, wait_event, state,
       left(query, 50) as query
from pg_stat_activity
where cardinality(pg_blocking_pids(pid)) > 0;
```

Kutayotgan jarayonlar bu yerda `wait_event_type = Lock` bilan ko'rinadi (69-dars). Zanjirning ildizi, ya'ni boshqa hech kimni kutmaydigan jarayon, odatda uzoq yoki `idle in transaction` holatidagi tranzaksiya.

## Chuqurroq: qaysi DDL nimani oladi va qancha ushlaydi

### Qulf rejimlari

Laboratoriyada har buyruq `payments` jadvalida qaysi rejimni olishini ko'ramiz. Buyruq ichki blokda bajariladi, `pg_locks` o'qiladi va blok xato bilan qaytariladi (65-darsdagi usul).

Asosiy qoida: ko'pchilik `ALTER TABLE` shakllari `ACCESS EXCLUSIVE` oladi, hujjat istisnolarni alohida ko'rsatadi. Tashqi kalit qo'shish ikkala jadvalda `SHARE ROW EXCLUSIVE` oladi. `VALIDATE CONSTRAINT` esa `SHARE UPDATE EXCLUSIVE`. `CREATE INDEX` jadvalga `SHARE` oladi, ya'ni yozuvlarni to'sadi, `CREATE INDEX CONCURRENTLY` esa `SHARE UPDATE EXCLUSIVE`.

### Table rewrite va skan

Qulf rejimidan tashqari buyruq nima qilishi muhim. Uch toifa:

- Faqat metadata: qator o'zgarmaydi, buyruq tez tugaydi. `ADD COLUMN` (null yoki o'zgarmas default bilan), `DROP COLUMN` (ustun faqat ko'rinmas bo'ladi), `text` dan `varchar` ga o'tish.
- Skan: jadval o'qiladi, lekin yozilmaydi. `ADD CONSTRAINT CHECK`, `SET NOT NULL`, tashqi kalitni tekshirish. Vaqt jadval hajmiga proporsional.
- Table rewrite: butun jadval va uning indekslari qayta yoziladi, vaqtincha ikki baravar joy kerak (hujjat shunday deydi). Volatile default (masalan `random()` yoki `clock_timestamp()`), stored generated ustun, identity ustun, cheklovli domain ustuni qo'shish, shuningdek ustun tipini o'zgartirish (binary coercible istisnolaridan tashqari) shunday.

Table rewrite ACCESS EXCLUSIVE ostida butun qayta yozish davomida ushlanadi, shuning uchun u eng xavfli turdagi. Rewrite'ni `pg_relation_filenode` ning o'zgarishi bilan aniqlash mumkin: yangi fayl yaratiladi.

### Xavfsiz retseptlar

**Cheklov va NOT NULL.** `ADD CONSTRAINT ... NOT VALID` jadvalni skanlamaydi va darhol commit bo'lishi mumkin (qulf hamon ACCESS EXCLUSIVE, lekin bir zumda). Keyin alohida `VALIDATE CONSTRAINT` eski qatorlarni tekshiradi va faqat `SHARE UPDATE EXCLUSIVE` oladi: yangi yozuvlar allaqachon cheklovga bo'ysunadi, shuning uchun parallel yozuvlar to'xtamaydi. Bu tashqi kalit va CHECK uchun ishlaydi (hujjatga ko'ra NOT NULL cheklovlari uchun ham). `SET NOT NULL` ni xavfsiz qilish: avval `CHECK (col IS NOT NULL) NOT VALID`, so'ng `VALIDATE`, so'ng `SET NOT NULL`: hujjatga ko'ra valid CHECK NULL yo'qligini isbotlasa, `SET NOT NULL` jadvalni skanlamaydi. Keyin ortiqcha CHECK ni o'chirish mumkin.

**Indekslar.** `CREATE INDEX CONCURRENTLY` yozuvlarni to'smaydi, lekin ikki marta skan qiladi va mavjud tranzaksiyalarni kutadi, shuning uchun ko'proq ishlaydi va sekinroq. U tranzaksiya blokida ishlamaydi. Xato bo'lsa `INVALID` indeks qoladi: uni o'chirib qayta urinish kerak (yoki `REINDEX INDEX CONCURRENTLY`). Indeksni cheklovga aylantirish uchun hujjat shunday yo'lni beradi: `CREATE UNIQUE INDEX CONCURRENTLY`, keyin `ADD CONSTRAINT ... USING INDEX`.

**Partitsiyalar.** `ALTER TABLE ... DETACH PARTITION ... CONCURRENTLY` ikki tranzaksiyada ishlaydi: avval ota jadval va partitsiyada `SHARE UPDATE EXCLUSIVE`, belgilash va commit, so'ng ota jadvalni ishlatayotgan tranzaksiyalarni kutish va oxirida partitsiyada `ACCESS EXCLUSIVE`. U tranzaksiya blokida ishlamaydi va default partitsiyali jadvalda ruxsat etilmaydi.

**Tip o'zgartirish.** Katta jadvalda `int` dan `bigint` ga to'g'ridan-to'g'ri `ALTER COLUMN TYPE` rewrite qiladi. Muqobil: yangi ustun qo'shish, uni bo'laklab (masalan 10 000 qatordan) to'ldirish, tayyor bo'lgach ilovani o'tkazish va eskisini o'chirish.

### lock_timeout

Lock queue xavfini qisqa kutish bilan kesamiz. `lock_timeout` qulf olish uchun kutishni cheklaydi: chegaradan oshsa so'rov `canceling statement due to lock timeout` xatosi (SQLSTATE `55P03`) bilan bekor qilinadi. U `statement_timeout` dan farqli faqat kutish vaqtiga qo'llanadi va har qulf olish urinishiga alohida. Hujjat uni `postgresql.conf` da o'rnatishni tavsiya qilmaydi, chunki hamma sessiyaga ta'sir qiladi: migratsiya sessiyasida o'rnatiladi. Sinov: ALTER 2 soniyada qulfni olmasa, o'zi chiqib ketadi, ortidagi so'rovlar esa ishlay boshlaydi. Migratsiya skripti keyin biroz kutib qayta urinadi.

## Misol: DDL qulflari, rewrite va lock_timeout

Birinchi tajriba: har DDL buyruq `payments` (va tashqi kalitda `customers`) jadvalida qaysi rejimlarni oladi. Oxirgi ikki qator validatsiya uchun: cheklovlar avval `NOT VALID` qo'shiladi va commit bo'ladi.

```pg run
create table customers (id int primary key, name text);
create table payments (id int primary key, customer_id int, amount numeric);
insert into customers select g, 'c' || g from generate_series(1, 3) g;
insert into payments select g, 1 + g % 3, g * 5 from generate_series(1, 10) g;

create table probe (n int, step text, payments_mode text, customers_mode text);

do $$
declare
  cmds text[] := array[
    'alter table payments add column note text',
    'alter table payments add column status text default ''new''',
    'alter table payments add constraint amount_pos check (amount > 0)',
    'alter table payments add constraint amount_pos check (amount > 0) not valid',
    'alter table payments alter column amount set not null',
    'alter table payments add constraint fk foreign key (customer_id) references customers (id)',
    'alter table payments add constraint fk foreign key (customer_id) references customers (id) not valid'
  ];
  res text[] := '{}';
  c text; p text; k text;
begin
  foreach c in array cmds loop
    begin
      execute c;
      select string_agg(mode, ', ' order by mode) into p from pg_locks
      where pid = pg_backend_pid() and relation = 'payments'::regclass;
      select string_agg(mode, ', ' order by mode) into k from pg_locks
      where pid = pg_backend_pid() and relation = 'customers'::regclass;
      res := res || (c || '|' || coalesce(p, '-') || '|' || coalesce(k, '-'));
      raise exception 'undo';
    exception when raise_exception then null;
    end;
  end loop;
  for i in 1 .. array_length(res, 1) loop
    insert into probe values (i, split_part(res[i], '|', 1), split_part(res[i], '|', 2), split_part(res[i], '|', 3));
  end loop;
end $$;

alter table payments add constraint amount_pos check (amount > 0) not valid;
alter table payments add constraint fk foreign key (customer_id) references customers (id) not valid;

do $$
declare
  cmds text[] := array[
    'alter table payments validate constraint amount_pos',
    'alter table payments validate constraint fk'
  ];
  res text[] := '{}';
  c text; p text; k text;
begin
  foreach c in array cmds loop
    begin
      execute c;
      select string_agg(mode, ', ' order by mode) into p from pg_locks
      where pid = pg_backend_pid() and relation = 'payments'::regclass;
      select string_agg(mode, ', ' order by mode) into k from pg_locks
      where pid = pg_backend_pid() and relation = 'customers'::regclass;
      res := res || (c || '|' || coalesce(p, '-') || '|' || coalesce(k, '-'));
      raise exception 'undo';
    exception when raise_exception then null;
    end;
  end loop;
  for i in 1 .. array_length(res, 1) loop
    insert into probe values (7 + i, split_part(res[i], '|', 1), split_part(res[i], '|', 2), split_part(res[i], '|', 3));
  end loop;
end $$;

select n, step, payments_mode, customers_mode from probe order by n;
```

```text
 n | step                                                                                                 | payments_mode                             | customers_mode
---+------------------------------------------------------------------------------------------------------+-------------------------------------------+------------------------------------------------------
 1 | alter table payments add column note text                                                            | AccessExclusiveLock                       | -
 2 | alter table payments add column status text default 'new'                                            | AccessExclusiveLock                       | -
 3 | alter table payments add constraint amount_pos check (amount > 0)                                    | AccessExclusiveLock                       | -
 4 | alter table payments add constraint amount_pos check (amount > 0) not valid                          | AccessExclusiveLock                       | -
 5 | alter table payments alter column amount set not null                                                | AccessExclusiveLock                       | -
 6 | alter table payments add constraint fk foreign key (customer_id) references customers (id)           | AccessShareLock, ShareRowExclusiveLock    | AccessShareLock, RowShareLock, ShareRowExclusiveLock
 7 | alter table payments add constraint fk foreign key (customer_id) references customers (id) not valid | AccessShareLock, ShareRowExclusiveLock    | AccessShareLock, ShareRowExclusiveLock
 8 | alter table payments validate constraint amount_pos                                                  | ShareUpdateExclusiveLock                  | -
 9 | alter table payments validate constraint fk                                                          | AccessShareLock, ShareUpdateExclusiveLock | AccessShareLock, RowShareLock
(9 rows)
```

Birinchi ikki qator: ustun qo'shish default bilan ham, defaultsiz ham `AccessExclusiveLock` oladi. Farq qulf rejimida emas, ushlab turish vaqtida (keyingi tajriba). 3 va 4-qatorlar: oddiy `ADD CONSTRAINT CHECK` ham, `NOT VALID` varianti ham ACCESS EXCLUSIVE oladi: NOT VALID qulfni yengillashtirmaydi, faqat skanni olib tashlaydi, ya'ni qulf bir zumda ushlanadi. `SET NOT NULL` ham ACCESS EXCLUSIVE. Tashqi kalit `payments` da `ShareRowExclusiveLock` oladi, `customers` da ham `ShareRowExclusiveLock` (qiymatni tekshiradigan variantda `RowShareLock` ham ko'rinadi), `AccessShareLock` esa tekshiruv so'rovlaridan keladi. Oxirgi ikki qator hujjatni tasdiqlaydi: `VALIDATE CONSTRAINT` `payments` da `ShareUpdateExclusiveLock` oladi, tashqi kalitda `customers` da qo'shimcha `RowShareLock`.

Ikkinchi tajriba: qaysi buyruq jadvalni qayta yozadi. Har qadamdan keyin `pg_relation_filenode` yoziladi, fayl o'zgargan bo'lsa rewrite bo'lgan.

```pg run
create table events (id int primary key, kind text);
insert into events select g, 'e' || g from generate_series(1, 1000) g;
create table fn (seq serial, step text, node oid);
insert into fn (step, node) values ('start', pg_relation_filenode('events'));

alter table events add column a int default 0;
insert into fn (step, node) values ('constant default', pg_relation_filenode('events'));

alter table events add column b double precision default random();
insert into fn (step, node) values ('volatile default', pg_relation_filenode('events'));

alter table events alter column kind type varchar;
insert into fn (step, node) values ('text to varchar', pg_relation_filenode('events'));

alter table events alter column id type bigint;
insert into fn (step, node) values ('int to bigint', pg_relation_filenode('events'));

select step, node <> lag(node) over (order by seq) as rewritten
from fn order by seq;
```

```text
 step             | rewritten
------------------+-----------
 start            | NULL
 constant default | f
 volatile default | t
 text to varchar  | f
 int to bigint    | t
(5 rows)
```

O'zgarmas default (`0`) rewrite qilmaydi, `random()` kabi volatile default qiladi. `text` dan `varchar` ga o'tish rewrite talab qilmaydi (binary coercible), `int` dan `bigint` ga o'tish esa jadvalni qayta yozadi. Yuqorida aytilgan toifalar shu yerda ko'rinadi. Birinchi qator `NULL`: solishtirish uchun oldingi qiymat yo'q.

Uchinchi tajriba: `lock_timeout` sozlamasi. U sessiya darajasida o'rnatiladi va `SET LOCAL` bilan tranzaksiya oxirida qaytadi.

```pg run
select name, setting, unit, context
from pg_settings
where name in ('lock_timeout', 'statement_timeout', 'deadlock_timeout')
order by name;

begin;
set local lock_timeout = '2s';
show lock_timeout;
commit;
show lock_timeout;
```

```text
 name              | setting | unit | context
-------------------+---------+------+-----------
 deadlock_timeout  | 1000    | ms   | superuser
 lock_timeout      | 0       | ms   | user
 statement_timeout | 0       | ms   | user
(3 rows)

 lock_timeout
--------------
 2s
(1 row)

 lock_timeout
--------------
 0
(1 row)
```

`lock_timeout` default'da 0 (o'chiq): migratsiya abadiy kutishi mumkin. Uni oddiy foydalanuvchi o'zgartiradi (`context = user`), `deadlock_timeout` esa faqat superuser. `SET LOCAL` qiymati faqat tranzaksiya ichida amal qiladi, commit'dan keyin 0 ga qaytadi. Bitta sessiyada kutishning o'zini ko'rsatib bo'lmaydi, chunki sessiya o'zini kutmaydi, shuning uchun lock queue ni yuqoridagi jadvalda o'qing.

### Mashq: cheklovni bloklamasdan qo'shish

Starter cheklovni bitta `ALTER TABLE` bilan qo'shadi, tekshirish ACCESS EXCLUSIVE ostida o'tadi. Ikki bosqichga bo'ling: `NOT VALID` bilan qo'shib `commit`, so'ng alohida tranzaksiyada `VALIDATE CONSTRAINT`.

```pg run
create table invoices (id int primary key, amount numeric not null);
insert into invoices select g, g from generate_series(1, 100) g;

create table answer (added_valid boolean, validate_mode text, validated boolean);

begin;
alter table invoices add constraint amount_positive check (amount > 0);
insert into answer (added_valid)
select convalidated from pg_constraint where conname = 'amount_positive';
update answer set validate_mode = (
  select string_agg(mode, ', ' order by mode) from pg_locks
  where pid = pg_backend_pid() and locktype = 'relation' and relation = 'invoices'::regclass
);
update answer set validated = (
  select convalidated from pg_constraint where conname = 'amount_positive'
);
commit;

select * from answer;
```

```pg test
select 'answer da bitta qator' as test,
       (select count(*) from answer) = 1 as ok;
select 'cheklov NOT VALID bilan qo''shilgan (added_valid = false)' as test,
       (select added_valid from answer) = false as ok;
select 'validatsiya SHARE UPDATE EXCLUSIVE oladi' as test,
       (select validate_mode from answer) = 'ShareUpdateExclusiveLock' as ok;
select 'oxirida cheklov tekshirilgan' as test,
       (select validated from answer) = true as ok;
select 'pg_constraint da cheklov valid' as test,
       (select convalidated from pg_constraint where conname = 'amount_positive') = true as ok;
```

## Qachon qo'llamaslik kerak

- Kichik jadval yoki texnik oyna bor joyda hamma retseptni bajarish ortiqcha. Bir necha ming qatorli jadvalda oddiy `ALTER TABLE` ham yetadi; murakkablik uni qo'llab-quvvatlashga ham xarajat.
- `CONCURRENTLY` ni tranzaksiya blokida ishlatib bo'lmaydi. Migratsiya vositasi hamma buyruqni bitta tranzaksiyaga o'rasa, uni o'chirish yoki alohida migratsiya qilish kerak.
- `NOT VALID` cheklovi mavjud ma'lumotni isbotlamaydi. Validatsiya o'tmaguncha eski qatorlar buzilgan bo'lishi mumkin va planner cheklovga tayanmaydi.
- `lock_timeout` uzoq tranzaksiya muammosini hal qilmaydi: u faqat migratsiyani navbatdan olib chiqadi. Sabab (uzun yoki `idle in transaction` tranzaksiya) alohida hal qilinadi.
- `lock_timeout` ni umumiy sozlamaga qo'ymang (hujjat tavsiyasi): ilovaning boshqa so'rovlari kutishda tasodifan xato oladi. Migratsiya sessiyasida o'rnating.
- Bitta tranzaksiyada ko'p DDL: qulflar oxirigacha ushlanadi. Har DDL ni alohida qisqa tranzaksiyada bajaring.

## Production'da

- Migratsiyadan oldin uzoq tranzaksiyalarni tekshiring: `select pid, state, xact_start, left(query, 60) from pg_stat_activity where xact_start < now() - interval '1 minute' order by xact_start`. `idle in transaction` holati (qulfni ushlab, hech narsa qilmayotgan sessiya) eng xavfli.
- Har migratsiya sessiyasida `SET lock_timeout = '2s'` (jadval qanchalik band bo'lsa shuncha qisqa) qo'ying va `55P03` da qayta urinishni skriptga yozing. `statement_timeout` ham qo'yilsa, `lock_timeout` ni undan kichik qiling: hujjatga ko'ra teng yoki katta qiymat ma'nosiz, chunki `statement_timeout` har doim oldin ishlaydi.
- Ko'p qatorni o'zgartiruvchi qadamlarni (backfill) bo'laklab, har bo'lakdan keyin commit bilan bajaring: bu qatorlarni qulflab, vakuumni to'xtatmaydi va replikatsiyani bosmaydi.
- Qayta urinish naqshi (Node.js, `pg`):

```ts
async function migrateWithRetry(client: Client, ddl: string, attempts = 10) {
  for (let i = 1; ; i++) {
    try {
      await client.query("SET lock_timeout = '2s'");
      await client.query(ddl);
      return;
    } catch (err: any) {
      if (err.code !== "55P03" || i >= attempts) throw err; // faqat lock_timeout
      await new Promise((r) => setTimeout(r, 500 * i + Math.random() * 500));
    }
  }
}
```

- Rewrite qiladigan buyruqlardan oldin joy va replika kechikishini hisoblang: hujjat vaqtincha ikki baravar joy kerakligini aytadi, ko'p WAL esa replikalarni orqada qoldiradi.
- Tashqi kalit qo'shayotganda ikki jadval ham `SHARE ROW EXCLUSIVE` oladi: avval `NOT VALID`, keyin `VALIDATE`.
- `log_lock_waits` (19 da default `on`) 1 soniyadan uzoq kutishlarni log'ga yozadi: migratsiya qayerda kutganini aynan shundan topasiz (67-dars).
- Bekor qilingan `CREATE INDEX CONCURRENTLY` ni tekshiring: `INVALID` indekslarni `\d` yoki `pg_index.indisvalid = false` orqali toping.

## Xulosa

- DDL xavfi ikki o'lchovli: qulf darajasi va ushlab turish vaqti. Metadata-only `ALTER TABLE` ham ACCESS EXCLUSIVE oladi, xavf esa uni olish uchun kutishda.
- Lock queue: kutayotgan ACCESS EXCLUSIVE ortida oddiy `SELECT` lar ham navbatda turadi, chunki so'rovlar kelish tartibida beriladi. Bitta uzoq yoki `idle in transaction` tranzaksiya butun jadvalni to'xtatishi mumkin.
- Table rewrite (volatile default, ko'p tip o'zgarishlari) eng og'ir; o'zgarmas default va `text` dan `varchar` ga o'tish rewrite qilmaydi. Tekshiruv: `pg_relation_filenode`.
- `NOT VALID` + `VALIDATE CONSTRAINT` skanni `SHARE UPDATE EXCLUSIVE` ostiga o'tkazadi; `SET NOT NULL` uchun avval valid CHECK; indeks uchun `CREATE INDEX CONCURRENTLY`; partitsiya uchun `DETACH ... CONCURRENTLY`.
- `lock_timeout` migratsiya sessiyasida qisqa qiymat bilan: kutish chegarasi tugasa `55P03` bilan chiqadi, skript qayta urinadi.
- Tekshirish: `pg_blocking_pids`, `pg_stat_activity`, `log_lock_waits` (qulf kutishlarini kuzatish 69-darsda).
