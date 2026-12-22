---
n: 83
slug: replication-slot
title: "Replication slot'lar"
summary: "Replication slot primary'ga consumer qaysi WAL va qaysi qator versiyalari hali kerakligini eslab qoldiradi: restart_lsn WAL'ni, xmin va catalog_xmin VACUUM'ni ushlab turadi. Physical va logical slot'lar, pg_replication_slots ustunlari (wal_status, safe_wal_size, invalidation_reason, inactive_since), max_slot_wal_keep_size va idle_replication_slot_timeout bilan himoya, failover slot'lar va PostgreSQL 19'dagi dinamik effective_wal_level. Laboratoriyada slot yaratamiz, holatini o'qiymiz va xavf hisobotini yozamiz."
duration: 55
sources:
  - id: pg-standby
    note: "'Replication Slots' bo'limi: slot WAL va qatorlarni consumer olguncha ushlab turadi, wal_keep_size va arxiv bilan taqqoslash, pg_wal to'lib ketishi haqida ogohlantirish, primary_slot_name misoli, slot nomi qoidalari"
  - id: pg-repl-config
    note: "config.sgml'dagi max_replication_slots (10), max_slot_wal_keep_size (-1), idle_replication_slot_timeout (0), wal_keep_size, primary_slot_name, hot_standby_feedback, sync_replication_slots va synchronized_standby_slots tavsiflari; default'lar shu yerdan"
  - id: rogov
    note: "Kitobdagi replikatsiya slot'lari mavzusi PostgreSQL 14 bo'yicha fon sifatida; wal_status, idle_timeout va failover ustunlari kabi yangi narsalar faqat 19 hujjati (system-views.sgml) bilan tekshirilgan"
quiz:
  - q: "Standby'ni slotsiz ishlatayotgan edingiz, u ikki kunga o'chdi va qayta yoqilganda kerakli WAL topilmadi. Slot buni qanday hal qiladi?"
    options:
      - "Slot WAL segmentlarini standby serverida nusxalab, o'sha yerda saqlab turadi"
      - "Primary `restart_lsn`'ni eslab, shu joydan keyingi WAL'ni consumer olguncha o'chirmaydi"
      - "Slot standby'ni orqada qolganda avtomatik yangi base backup'dan qayta quradi"
      - "Slot eski WAL'ni siqib, `max_wal_size` ichida yo'qotishsiz saqlab boradi"
    answer: 1
    explain: "Slot primary'dagi kichik persistent yozuv: unda consumer olishi kerak bo'lgan eng eski joy (restart_lsn) turadi, checkpoint shu joydan keyingi WAL'ni o'chirmaydi. Standby serverida hech narsa saqlanmaydi, qayta qurish ham avtomatik emas. Narx: standby qaytmasa WAL to'planaveradi."
  - q: "Birovning standby'i o'chirilgan, lekin uning slot'i primary'da qolib ketgan. max_slot_wal_keep_size = -1, idle_replication_slot_timeout = 0. Bir necha kundan keyin nima kutiladi?"
    options:
      - "Primary faol bo'lmagan slot'ni bir necha kundan keyin o'zi o'chiradi"
      - "Hech narsa bo'lmaydi, chunki faol bo'lmagan slot resurs ushlamaydi"
      - "Faqat log'ga ogohlantirish yoziladi, eski WAL esa o'chirilaveradi"
      - "pg_wal cheklovsiz to'lib boradi va primary to'xtashi mumkin"
    answer: 3
    explain: "Ikkala himoya sozlamasi default holatida (-1 va 0) slot cheksiz WAL ushlab turadi. Disk to'lsa primary WAL yozolmay qoladi. Himoya: max_slot_wal_keep_size, idle_replication_slot_timeout va monitoring. Slot o'zi o'chmaydi va faolsizligidan qat'i nazar WAL'ni ushlab turadi."
  - q: "pg_replication_slots'da ikki slot bor: biri wal_status = 'unreserved', ikkinchisi 'lost'. Farq nima?"
    options:
      - "unreserved hali tiklanishi mumkin, lost holatidagi slot esa butunlay yaroqsiz"
      - "Ikkalasi ham yaroqsiz slot, faqat PostgreSQL versiyasiga qarab nomi boshqa"
      - "unreserved: slot hozir consumer bilan band, lost: slot bo'sh turibdi"
      - "unreserved: bu logical slot, lost: bu consumer'i uzilgan physical slot"
    answer: 0
    explain: "Hujjatga ko'ra unreserved holat odatda max_slot_wal_keep_size manfiy bo'lmaganda uchraydi va reserved yoki extended'ga qaytishi mumkin. lost esa slot butunlay yaroqsiz degani, uni ishlatib bo'lmaydi va qayta yaratish kerak. Holat slot turi yoki bandligi haqida emas, kerakli WAL mavjudligi haqida."
  - q: "Logical slot'li klasterda jadvallar bloat bo'ldi va VACUUM dead tuple'larni tozalamayapti. Slot'ning qaysi ustuni bunga ishora qilishi mumkin?"
    options:
      - "`confirmed_flush_lsn` bo'sh: shu sababli VACUUM butun jadvalni o'tkazib yuboradi"
      - "`catalog_xmin` (yoki `xmin`) eski: VACUUM yangiroq dead qatorlarni o'chirmaydi"
      - "`plugin` ustuni noto'g'ri: decoding plugin'i VACUUM'ni to'g'ridan-to'g'ri qulflaydi"
      - "`two_phase` true: bunday slot mavjud bo'lsa, autovacuum umuman ishlamaydi"
    answer: 1
    explain: "Slot WAL'dan tashqari xmin va catalog_xmin orqali VACUUM'ni ham cheklaydi: katalog qatorlari decoding uchun kerak bo'lishi mumkin. Hujjat ekstremal holatda wraparound'ni oldini olish uchun server to'xtashi mumkinligini ham yozadi (27-dars). Qolgan ustunlar bu holatga aloqasiz."
  - q: "Logical slot'dan o'qiyotgan consumer'ning primary'si crash bo'lib qayta ishga tushdi. Slot'ning confirmed_flush_lsn pozitsiyasi haqida nima to'g'ri?"
    options:
      - "Pozitsiya har commit'da diskka yoziladi, shuning uchun u hech qachon orqaga qaytmaydi"
      - "Slot crash'dan keyin o'chiriladi, shuning uchun consumer uni qaytadan yaratishi kerak"
      - "Pozitsiya checkpoint'da saqlanadi: oxirgi o'zgarishlar qayta yuborilishi mumkin"
      - "Slot crash'dan keyin mavjud hamma WAL'ni boshidan to'liq qayta decoding qiladi"
    answer: 2
    explain: "Hujjatga ko'ra slot crash-safe (yo'qolmaydi), lekin joriy pozitsiya checkpoint'da saqlanadi. Shuning uchun at-least-once yetkazish: consumer so'nggi ko'rgan LSN'ni o'zi eslab, takror kelgan o'zgarishni o'tkazib yuborishi kerak (replication origin shu uchun)."
  - q: "Primary'da wal_level = replica. PostgreSQL 19'da birinchi logical slot yaratildi. effective_wal_level nima bo'ladi?"
    options:
      - "replica bo'lib qoladi: logical slot uchun `wal_level`'ni o'zgartirib, restart kerak"
      - "minimal bo'ladi: kerakli ma'lumotni slot o'zi saqlagani uchun WAL qisqaradi"
      - "logical bo'ladi: birinchi slot uni ko'taradi, oxirgisi o'chirilsa, replica'ga qaytadi"
      - "Bo'sh qoladi: `wal_level` logical bo'lmagani uchun slot yaratish xato beradi"
    answer: 2
    explain: "19'dan boshlab wal_level = replica bo'lsa, birinchi logical slot effective_wal_level'ni logical'ga ko'taradi va oxirgi slot o'chirilsa pasaytiradi (pasaytirish checkpointer tomonidan asinxron). Laboratoriyada slot yaratilgach effective_wal_level logical bo'lishini ko'rasiz. Restart faqat wal_level'ning o'zini o'zgartirish uchun kerak."
task:
  title: "Slot xavf hisoboti"
  prompt: |
    Starter uchta slot yaratadi: `standby_a` (physical, WAL hali rezerv qilinmagan), `standby_b` (physical, darhol rezerv qilingan) va `cdc_orders` (logical, `pgoutput`). Shundan keyin `slot_report` view'ini noto'g'ri hisoblaydi. View'ni to'g'rilang, ustunlari quyidagicha bo'lsin:

    - `slot_name`, `slot_type`, `active` (`pg_replication_slots`dan);
    - `retained_bytes`: joriy WAL LSN'i bilan slot'ning `restart_lsn` farqi (bayt). `restart_lsn` bo'sh bo'lsa NULL;
    - `holds_vacuum`: slot `xmin` yoki `catalog_xmin` ushlab tursa `true`;
    - `risk`: `restart_lsn` bo'sh bo'lsa `WAL ushlamaydi`; aks holda `wal_status` `lost` bo'lsa yoki `invalidation_reason` bo'sh bo'lmasa `yaroqsiz`; aks holda slot faol bo'lmasa `faol emas, WAL ushlab turibdi`; aks holda `normal`.

    View haqiqiy `pg_replication_slots` ustiga qurilishi kerak: tekshiruv uchala slot uchun qiymatlarni katalogdan qayta hisoblaydi.
  lang: sql
  starter: |
    select slot_name from pg_create_physical_replication_slot('standby_a');
    select slot_name from pg_create_physical_replication_slot('standby_b', true);
    select slot_name from pg_create_logical_replication_slot('cdc_orders', 'pgoutput');

    create view slot_report as
    select slot_name, slot_type, active,
           pg_wal_lsn_diff(pg_current_wal_lsn(), confirmed_flush_lsn) as retained_bytes,
           (xmin is not null) as holds_vacuum,
           'normal'::text as risk
    from pg_replication_slots;

    select slot_name, slot_type, active, retained_bytes is not null as has_bytes, holds_vacuum, risk
    from slot_report
    order by slot_name;
  solution: |
    select slot_name from pg_create_physical_replication_slot('standby_a');
    select slot_name from pg_create_physical_replication_slot('standby_b', true);
    select slot_name from pg_create_logical_replication_slot('cdc_orders', 'pgoutput');

    create view slot_report as
    select slot_name, slot_type, active,
           pg_wal_lsn_diff(pg_current_wal_lsn(), restart_lsn) as retained_bytes,
           (xmin is not null or catalog_xmin is not null) as holds_vacuum,
           case
             when restart_lsn is null then 'WAL ushlamaydi'
             when wal_status = 'lost' or invalidation_reason is not null then 'yaroqsiz'
             when not active then 'faol emas, WAL ushlab turibdi'
             else 'normal'
           end as risk
    from pg_replication_slots;

    select slot_name, slot_type, active, retained_bytes is not null as has_bytes, holds_vacuum, risk
    from slot_report
    order by slot_name;
  solutionNotes: |
    - `restart_lsn` slot ushlab turgan eng eski WAL joyi. Starter `confirmed_flush_lsn`dan foydalanadi: u logical slot'larga xos va physical'da NULL, shuning uchun physical slot'lar uchun natija noto'g'ri.
    - `pg_wal_lsn_diff(pg_current_wal_lsn(), restart_lsn)` NULL argumentda NULL beradi, shuning uchun rezerv qilinmagan `standby_a` uchun alohida shart shart emas, lekin `risk` bo'yicha `restart_lsn is null` tekshiruvi birinchi turishi kerak.
    - `holds_vacuum` ikkala ustundan olinadi: physical slot `xmin`ni (standby `hot_standby_feedback` yuborsa), logical slot esa `catalog_xmin`ni ushlaydi. Starter faqat `xmin`ni tekshiradi va logical slot'ni o'tkazib yuboradi.
    - `invalidation_reason` bo'sh bo'lmasa slot yaroqsiz bo'lgan, `wal_status = 'lost'` ham shu holatni bildiradi; ikkalasi alohida tekshiriladi, chunki biri ikkinchisidan oldin ko'rinishi mumkin.
    - Real serverda xuddi shu view monitoring tizimiga beriladi: `risk != 'normal'` va `retained_bytes` o'sishi signal.
  checklist:
    - "view `pg_replication_slots` ustiga qurilgan, qiymatlar qo'lda yozilmagan"
    - "`retained_bytes` `restart_lsn` bo'yicha, `restart_lsn` bo'sh bo'lsa NULL"
    - "`holds_vacuum` `xmin` va `catalog_xmin` ikkalasini hisobga oladi"
    - "`risk` tartibi: avval rezerv qilinmagan, so'ng yaroqsiz, so'ng faol emas"
---

## Muammo

Standby bir kunga o'chib qoldi, qaytib yoqilganda log'da "requested WAL segment has already been removed" xabari paydo bo'ldi va u yetib ololmadi. Siz `wal_keep_size`ni oshirdingiz, lekin hajmni topish topishmoq: kam bo'lsa yana yo'qotasiz, ko'p bo'lsa bekorga disk ushlaysiz. Ikkinchi holat teskari: kimdir loyihani bekor qildi, standby o'chdi, lekin primary'da `pg_wal` har kuni gigabaytlar o'sib, bir hafta ichida diskni to'ldirdi. Uchinchi: faqat bitta jadvalning o'zgarishlarini boshqa tizimga oqizayotgan consumer to'xtadi, endi hamma jadvallar bloat bo'ladi va `VACUUM` ishlamayapti.

Uchala holatning mexanizmi bitta: primary consumer nimani hali olmaganini bilishi kerak. Buni replication slot hal qiladi va aynan shu sabab uni noto'g'ri boshqarish primary'ni yiqitishi mumkin. Bu dars slot'ning nimani eslab qolishini, qanday ko'rinishini va qanday cheklashni ko'rsatadi. Standby tomoni 82-darsda ko'rilgan.

## Asosiy g'oya

Replication slot primary'dagi kichik, persistent yozuv. Unda consumer (standby yoki logical decoding mijozi) qayergacha olganini bildiruvchi pozitsiyalar saqlanadi. Primary bu pozitsiyalardan keyingi resurslarni o'chirmaydi:

- **WAL.** Slot'ning `restart_lsn` ustuni consumer'ga hali kerak bo'lishi mumkin bo'lgan eng eski WAL manzili. Checkpoint (75-dars) bu manzildan keyingi segmentlarni qayta ishlatmaydi.
- **Qator versiyalari.** `xmin` ustuni physical slot'da standby `hot_standby_feedback` yuborgan bo'lsa uning xmin gorizontini saqlaydi (85-dars), `catalog_xmin` esa logical slot'da decoding uchun kerak katalog qatorlarini. `VACUUM` bu tranzaksiyalardan keyin o'chirilgan versiyalarni olib tashlay olmaydi (29-dars).

Slot ulanishga bog'liq emas: consumer uzilsa ham slot qoladi, server crash bo'lsa ham saqlanadi. Aynan shu uni `wal_keep_size`dan ustun qiladi: u qancha WAL kerakligini taxmin qilmaydi, aniq kerakligicha ushlaydi. Hujjat ham shu taqqoslashni beradi: `wal_keep_size` va arxiv ko'pincha kerakdan ko'proq segment ushlab turadi, slot esa faqat kerakligini.

```mermaid
flowchart LR
    C["consumer<br/>(standby yoki decoding mijozi)"] -->|"qabul qildim: LSN"| SL["slot<br/>restart_lsn, xmin, catalog_xmin"]
    SL -->|"shu LSN'dan keyingi WAL'ni o'chirma"| CK["checkpoint"]
    SL -->|"shu xmin'dan keyingi versiyalarni o'chirma"| VA["VACUUM"]
```

### Physical va logical

Physical slot standby uchun. Primary'da yaratiladi (SQL funksiyasi yoki replikatsiya protokoli buyrug'i bilan), standby'da `primary_slot_name` orqali ko'rsatiladi. `pg_basebackup` ham `--slot` va `--create-slot` bilan slot yarata oladi (79-dars). Slot nomi faqat kichik harf, raqam va pastki chiziqdan iborat bo'ladi; `pg_conflict_detection` nomi 19'da zaxiralangan (logical replication'dagi konflikt aniqlash uchun, 86-dars).

Logical slot logical decoding uchun (86-dars): u bitta baza bilan bog'langan, `plugin` (masalan `pgoutput`) o'zgarishlarni qaysi formatda berishini belgilaydi. Physical slotdan farqli, uning `confirmed_flush_lsn` ustuni bor: consumer tasdiqlagan oxirgi o'zgarish. Bir slot'dan bir vaqtda faqat bitta consumer o'qiydi.

## Chuqurroq: slot holati va cheklov

### pg_replication_slots

Asosiy ustunlar (19 hujjati bo'yicha):

- `active`, `active_pid`: slot hozir oqim bilan ishlatilyaptimi va qaysi jarayon bilan.
- `restart_lsn`: slot ushlab turgan eng eski WAL. `pg_create_physical_replication_slot` ning ikkinchi argumenti `immediately_reserve` `true` bo'lmasa, WAL birinchi ulanishda rezerv qilinadi va shu paytgacha `restart_lsn` NULL.
- `wal_status`: `reserved` (WAL `max_wal_size` ichida), `extended` (`max_wal_size`dan oshgan, lekin slot yoki `wal_keep_size` saqlayapti), `unreserved` (slot kerakli WAL'ni endi ushlamaydi, ba'zilari keyingi checkpoint'da o'chiriladi; holat qaytishi mumkin) va `lost` (slot yaroqsiz).
- `safe_wal_size`: slot `lost` bo'lmasdan oldin yozish mumkin bo'lgan bayt soni. `max_slot_wal_keep_size` -1 bo'lsa NULL.
- `inactive_since`: slot qachondan beri faol emas.
- `invalidation_reason`: `wal_removed`, `rows_removed`, `wal_level_insufficient` yoki `idle_timeout`. Bo'sh bo'lmasa slot yaroqsiz.
- `failover`, `synced`: logical slot'ning standby'ga sinxronlanishi (quyida).

`pg_stat_replication_slots` esa logical slot'larning decoding statistikasini beradi: diskka to'kilgan (`spill_*`) va oqim qilingan (`stream_*`) tranzaksiyalar, `total_txns`, `total_bytes`. Ular `logical_decoding_work_mem`ni sozlashga yordam beradi.

### Ikki himoya sozlamasi

`max_replication_slots` (default 10, restart bilan) slot soni chegarasini belgilaydi. Ikki parametr esa ushlab turilgan WAL hajmini cheklaydi, ikkalasi ham default'da o'chiq:

| Parametr | Default | Ma'nosi |
| --- | --- | --- |
| `max_slot_wal_keep_size` | -1 (cheksiz) | Checkpoint paytida slot ushlashi mumkin bo'lgan WAL hajmi. `restart_lsn` joriy LSN'dan shu hajmdan ko'proq orqada qolsa, slot'dan foydalanayotgan consumer davom eta olmay qoladi: slot `lost` bo'ladi |
| `idle_replication_slot_timeout` | 0 (o'chiq) | Faol bo'lmagan slot shu muddatdan keyin yaroqsiz qilinadi (`invalidation_reason = idle_timeout`). Tekshiruv checkpoint paytida o'tadi, muddat `inactive_since`dan hisoblanadi |

`idle_replication_slot_timeout` WAL ushlamaydigan slot'larga va standby'da primary'dan sinxronlanayotgan slot'larga (`synced = true`) tegmaydi. Ikkalasi ham tanlov: ularni yoqish primary'ni to'lishdan saqlaydi, lekin consumer yo'qotiladi va uni qayta qurish kerak (physical uchun yangi base backup, logical uchun yangi slot va qayta nusxalash). Qaysi yo'qotish arzonligini oldindan hal qiling.

### Slot'ning hayot sikli

Real serverda slot'ning oddiy hayoti shunday ketadi. Primary'da slot yaratiladi (yoki `pg_basebackup -C -S standby_a` shuni base backup bilan birga qiladi), standby'ning `primary_slot_name`iga yoziladi va walreceiver ulanishda shu slot bo'yicha oqim boshlaydi:

```sql
-- primary
select slot_name from pg_create_physical_replication_slot('standby_a', true);

-- standby (postgresql.conf)
-- primary_conninfo = 'host=10.0.0.10 user=replicator application_name=replica_a'
-- primary_slot_name = 'standby_a'

-- primary: ulanishdan keyin active = true, active_pid walsender jarayoni
select slot_name, active, active_pid, restart_lsn, wal_status from pg_replication_slots;
```

Standby ulangach `active` `true` bo'ladi va `restart_lsn` standby WAL'ni flush qilgani sari oldinga siljiydi: shundan keyin eski segmentlar checkpoint'da qayta ishlatiladi. Slot'ni oldinga surish (`pg_replication_slot_advance`) mumkin, lekin hujjatga ko'ra orqaga emas: o'tkazib yuborilgan o'zgarishlar qaytmaydi. Standby'ni butunlay olib tashlashda slot'ni o'chirish unutilmasligi kerak, bu ro'yxatga kirmagan odatiy qadam. Faol slot'ni (consumer ulanib turgan) o'chirib bo'lmaydi, avval consumer'ni to'xtatish kerak.

Temporary slot ham bor: u diskka yozilmaydi, faqat joriy sessiya uchun yashaydi va xatoda yoki sessiya tugaganda avtomatik o'chadi. Qisqa muddatli ish uchun qulay: unutilib qolib WAL ushlab turish xavfi yo'q.

### Logical slot va pozitsiya

Logical slot har o'zgarishni oddiy ishda bir marta chiqaradi. Lekin hujjatga ko'ra uning joriy pozitsiyasi faqat checkpoint paytida diskka yoziladi, shuning uchun crash'dan keyin slot ilgariroq LSN'ga qaytib, oxirgi o'zgarishlar qayta yuborilishi mumkin. Demak yetkazish at-least-once va consumer takrorni bardosh bilan qabul qilishi shart. Buning uchun replication origin (replication progress tracking) mexanizmi bor. Slot consumer holatini bilmaydi: ketma-ket turli consumer'lar bitta slot'dan o'qiyversa, har biri avvalgisi to'xtagan joydan davom etadi.

### Failover slot'lar va dinamik WAL level

Standby promote qilinganda logical slot yo'qolsa, consumer'lar qayta boshlashga majbur bo'ladi. Buni oldini olish uchun slot'ni `failover = true` bilan yaratish va standby'da `sync_replication_slots = on` qilish kerak: standby slot'ni davriy sinxronlaydi. Hujjatga ko'ra buning uchun primary va standby orasida physical slot (`primary_slot_name`), standby'da `hot_standby_feedback` va `primary_conninfo`da `dbname` shart; primary'da esa physical slot nomi `synchronized_standby_slots`ga yoziladi, shunda logical consumer standby'dan oldinga o'tib ketmaydi. Bu sozlama sxemasi 87-darsda failover bilan birga qaytadi.

PostgreSQL 19'da yana bir yangilik: `wal_level = replica` bo'lsa birinchi logical slot `effective_wal_level`ni `logical`ga ko'taradi va oxirgisi o'chirilsa pasaytiradi. Pasaytirish checkpointer tomonidan asinxron bajariladi. Eskicha `wal_level = logical` ham ishlaydi, lekin endi restart shart emas.

## Misol: slot yaratish va ko'rish

Laboratoriyada walsender ham, consumer ham yo'q, lekin slot'lar katalog ob'ekti sifatida to'liq ishlaydi. Avval ikki physical slot: biri `immediately_reserve` siz, biri bilan.

```pg run
select slot_name from pg_create_physical_replication_slot('standby_a');
select slot_name from pg_create_physical_replication_slot('standby_b', true);

select slot_name, slot_type, active, restart_lsn is not null as reserved,
       wal_status, safe_wal_size, temporary
from pg_replication_slots
order by slot_name;

select name, setting
from pg_settings
where name in ('max_replication_slots', 'max_slot_wal_keep_size', 'idle_replication_slot_timeout', 'wal_keep_size')
order by name;
```

```text
 slot_name
-----------
 standby_a
(1 row)

 slot_name
-----------
 standby_b
(1 row)

 slot_name | slot_type | active | reserved | wal_status | safe_wal_size | temporary
-----------+-----------+--------+----------+------------+---------------+-----------
 standby_a | physical  | f      | f        | NULL       | NULL          | f
 standby_b | physical  | f      | t        | reserved   | NULL          | f
(2 rows)

 name                          | setting
-------------------------------+---------
 idle_replication_slot_timeout | 0
 max_replication_slots         | 10
 max_slot_wal_keep_size        | -1
 wal_keep_size                 | 0
(4 rows)
```

`standby_a` uchun `restart_lsn` bo'sh va `wal_status` NULL: WAL hali rezerv qilinmagan, ya'ni bu slot hozircha hech narsa ushlab turmaydi. `standby_b` darhol rezerv qilindi: `reserved` va `wal_status = reserved`. `safe_wal_size` ikkalasida NULL, chunki `max_slot_wal_keep_size` = -1: cheklov yo'q, "xavfsiz hajm" tushunchasi ham yo'q. Default'lar hujjatga mos: 10 slot, `wal_keep_size` 0, ikkala himoya o'chiq.

Endi logical slot. U `effective_wal_level`ni va katalog xmin'ini o'zgartiradi.

```pg run
select current_setting('wal_level') as wal_level,
       current_setting('effective_wal_level') as effective_before;

select slot_name from pg_create_logical_replication_slot('cdc_orders', 'pgoutput');

select current_setting('effective_wal_level') as effective_after_create;

select slot_name, plugin, slot_type, database, active,
       restart_lsn is not null as reserved,
       confirmed_flush_lsn is not null as has_flush_lsn,
       xmin is not null as has_xmin,
       catalog_xmin is not null as has_catalog_xmin,
       failover, two_phase
from pg_replication_slots
where slot_name = 'cdc_orders';

do $$ begin perform pg_drop_replication_slot('cdc_orders'); end $$;

select count(*) as slots_left from pg_replication_slots;
```

```text
 wal_level | effective_before
-----------+------------------
 replica   | replica
(1 row)

 slot_name
------------
 cdc_orders
(1 row)

 effective_after_create
------------------------
 logical
(1 row)

 slot_name  | plugin   | slot_type | database | active | reserved | has_flush_lsn | has_xmin | has_catalog_xmin | failover | two_phase
------------+----------+-----------+----------+--------+----------+---------------+----------+------------------+----------+-----------
 cdc_orders | pgoutput | logical   | postgres | f      | t        | t             | f        | t                | f        | f
(1 row)

 slots_left
------------
 0
(1 row)
```

`wal_level` `replica` bo'lishiga qaramay, logical slot yaratilgach `effective_wal_level` `logical` bo'ldi: bu 19'ning dinamik rejimi. Logical slot darhol rezerv qiladi (`restart_lsn`) va `confirmed_flush_lsn` bor; physical'dan farqli, u `catalog_xmin`ni ushlaydi, `xmin`ni esa yo'q: katalog qatorlarini VACUUM'dan himoya qiladi. `failover` va `two_phase` default'da `false`. Oxirgi buyruq slot'ni o'chirdi va bu blokda (u yangi bazada ishlaydi) boshqa slot qolmadi. Slot'ni o'chirish unga bog'liq WAL va xmin ushlashni to'xtatadi: shuning uchun kerak bo'lmagan slot'ni darhol `pg_drop_replication_slot` bilan tozalang. Hujjatga ko'ra slot o'chirilgach `effective_wal_level`ning pasayishi asinxron.

Slot bilan ishlashda xatolar ham aniq:

```pg run
select pg_create_physical_replication_slot('Bad-Name');
select pg_create_physical_replication_slot('standby_a');
select pg_create_physical_replication_slot('standby_a');
```

```text
ERROR: replication slot name "Bad-Name" contains invalid character
HINT: Replication slot names may only contain lower case letters, numbers, and the underscore character.

 pg_create_physical_replication_slot
-------------------------------------
 (standby_a,)
(1 row)

ERROR: replication slot "standby_a" already exists
```

Birinchi buyruq nomga xato beradi (faqat kichik harf, raqam va pastki chiziq). Ikkinchisi slot'ni yaratadi, uchinchisi esa shu nom bilan takroran yaratmoqchi bo'lgani uchun yiqiladi.

### Mashq: slot xavf hisoboti

Starter uchta slot yaratadi va `slot_report` view'ini yozadi, lekin u `confirmed_flush_lsn`dan foydalanadi (physical slot'larda u NULL), `holds_vacuum` faqat `xmin`ni ko'radi va `risk` doim `normal`. To'g'rilang.

```pg run
select slot_name from pg_create_physical_replication_slot('standby_a');
select slot_name from pg_create_physical_replication_slot('standby_b', true);
select slot_name from pg_create_logical_replication_slot('cdc_orders', 'pgoutput');

create view slot_report as
select slot_name, slot_type, active,
       pg_wal_lsn_diff(pg_current_wal_lsn(), confirmed_flush_lsn) as retained_bytes,
       (xmin is not null) as holds_vacuum,
       'normal'::text as risk
from pg_replication_slots;

select slot_name, slot_type, active, retained_bytes is not null as has_bytes, holds_vacuum, risk
from slot_report
order by slot_name;
```

```pg test
select 'slot_report view mavjud' as test,
       exists (select 1 from pg_views where viewname = 'slot_report') as ok;
select 'standby_a: retained_bytes NULL, risk = WAL ushlamaydi' as test,
       (select retained_bytes is null and risk = 'WAL ushlamaydi' from slot_report where slot_name = 'standby_a') as ok;
select 'standby_b: retained_bytes bor va manfiy emas' as test,
       (select retained_bytes >= 0 from slot_report where slot_name = 'standby_b') as ok;
select 'standby_b: faol emas, WAL ushlab turibdi' as test,
       (select risk from slot_report where slot_name = 'standby_b') = 'faol emas, WAL ushlab turibdi' as ok;
select 'cdc_orders: holds_vacuum true, standby_b: false' as test,
       (select holds_vacuum from slot_report where slot_name = 'cdc_orders')
       and not (select holds_vacuum from slot_report where slot_name = 'standby_b') as ok;
select 'cdc_orders: retained_bytes restart_lsn bo''yicha' as test,
       (select retained_bytes is not null from slot_report where slot_name = 'cdc_orders') as ok;
```

## Qachon qo'llamaslik kerak

- Standby'siz yoki o'chirilgan consumer'ning slot'ini qoldirmang. Eng keng tarqalgan avariya: unutilgan slot `pg_wal`ni to'ldiradi. Slot'ni yaratgan jarayon (yoki odam) uni o'chirishga ham javobgar.
- Cheklovsiz slot qo'ymang. `max_slot_wal_keep_size = -1` va `idle_replication_slot_timeout = 0` birga o'rnatilsa, bitta to'xtagan consumer primary'ni to'xtatishi mumkin. Qaysi birini yoqish biznesga bog'liq: slot'ni yo'qotish yoki disk to'lishi xavfi. Odatda disk to'lishi qimmatroq.
- Slot'ni "tezlatuvchi" deb o'ylamang. U faqat resurslarni ushlab turadi; replikatsiya tezligiga ta'sir qilmaydi. Tez ishlash uchun 82-darsdagi lag sabablarini tuzating.
- Arxiv bor bo'lsa slot majburiy emas. Hujjatga ko'ra standby o'qiy oladigan WAL arxivi bo'lsa, `wal_keep_size` yoki slot kerak emas, standby arxivdan yetib oladi. Slot esa arxiv bo'lmaganda va `hot_standby_feedback` bilan birga ishonchli himoya.
- `hot_standby_feedback`ni slotsiz ishonchli deb o'ylamang: hujjatga ko'ra u standby uzilgan davrda himoya bermaydi. Slot qatori `xmin`ni uzilishdan keyin ham saqlaydi. Buning narxi: standby qaytmasa `VACUUM` blok bo'lib, bloat o'sadi.
- Slot standby'ni sinxron qilmaydi: sinxron replikatsiya alohida mexanizm (84-dars).

## Production'da

- Monitoring so'rovi: `pg_wal_lsn_diff(pg_current_wal_lsn(), restart_lsn)` har slot uchun. O'sish va `active = false` kombinatsiyasi asosiy signal. Uni `inactive_since`, `wal_status` va `safe_wal_size` bilan to'ldiring.
- `wal_status` `unreserved` yoki `lost` bo'lsa, ogohlantirish. `invalidation_reason`ning bo'sh bo'lmasligi slot'ni qayta qurish zarurligini bildiradi.
- `pg_replication_slots.xmin` va `catalog_xmin`ni `age()` bilan o'lchang: eski slot VACUUM'ni to'xtatadi va ekstremal holda wraparound xavfini tug'diradi (27-dars).
- `pg_stat_replication_slots`: logical slot'larda `spill_bytes` va `stream_bytes` katta bo'lsa `logical_decoding_work_mem`ni ko'rib chiqing.
- Slot'lar soni `max_replication_slots`ga yaqinlashmasin: yangi consumer ulanolmay qoladi. Parametr restart talab qiladi.
- Failover rejalashtirilgan bo'lsa: logical slot'larda `failover = true`, `synced` ustuni standby'da, `synchronized_standby_slots`: 87-darsda.

## Xulosa

- Replication slot primary'dagi persistent yozuv: `restart_lsn` bilan WAL'ni, `xmin` va `catalog_xmin` bilan VACUUM'ni consumer olguncha ushlab turadi. U ulanishga bog'liq emas va crash'da saqlanadi.
- Physical slot standby uchun (`primary_slot_name`), logical slot decoding uchun; logical slotda `confirmed_flush_lsn` bor va pozitsiya faqat checkpoint'da diskka yoziladi, shuning uchun yetkazish at-least-once.
- Default'da ikkala himoya o'chiq: `max_slot_wal_keep_size = -1`, `idle_replication_slot_timeout = 0`. Faol bo'lmagan slot cheksiz WAL ushlab, diskni to'ldirishi mumkin.
- `wal_status` (`reserved`, `extended`, `unreserved`, `lost`), `safe_wal_size`, `inactive_since` va `invalidation_reason` slot salomatligini ko'rsatadi.
- PostgreSQL 19'da logical slot yaratilganda `effective_wal_level` avtomatik `logical`ga ko'tariladi; failover slot'lar standby'ga sinxronlanib, promote'dan keyin ham ishlaydi.
- Keyingi dars: sinxron replikatsiya commit'ni standby tasdig'iga bog'laydi va quorum bilan narxni boshqaradi.
