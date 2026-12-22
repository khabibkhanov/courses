---
n: 75
slug: checkpoint
title: "Checkpoint: jarayon va sozlash"
summary: "Checkpoint nima kafolatlaydi: redo pozitsiyasigacha hamma o'zgarish data fayllarda, undan oldingi WAL kerak emas. Qadamlar: redo pointer, iflos buffer'larni spread qilib yozish, fsync, checkpoint yozuvi va pg_control, eski segmentlarni qayta ishlatish. Triggerlar (checkpoint_timeout, max_wal_size, CHECKPOINT, shutdown), checkpoint_completion_target, min_wal_size, checkpoint_flush_after, log_checkpoints, pg_stat_checkpointer, tiklash vaqti va FPI hajmi orasidagi muvozanat. Laboratoriyada iflos buffer'lar, pg_control_checkpoint, CHECKPOINT (FLUSH_UNLOGGED) va checkpoint yozuvlari ko'rsatiladi."
duration: 55
sources:
  - id: pg-wal-config
    note: "WAL Configuration bo'limi: checkpoint - data fayllar shu pozitsiyagacha yangilangan nuqta; checkpoint_timeout va max_wal_size'dan qaysi biri oldin yetsa boshlanadi (default 5 daqiqa va 1 GB); yozuv 'spread' qilinadi, checkpoint_completion_target 0.9; WAL yozilmagan bo'lsa checkpoint o'tkazib yuboriladi; min_wal_size, segmentlarni qayta ishlatish; checkpoint_warning; restartpoint; qisqa interval va full page writes munosabati"
  - id: pg-wal-settings
    note: "Server Configuration: Write Ahead Log: checkpoint_timeout (30 soniyadan 1 kungacha), checkpoint_completion_target, checkpoint_flush_after (Linux'da default 256kB), checkpoint_warning (default 30 soniya), max_wal_size ('soft limit', default 1 GB), min_wal_size (default 80 MB), log_checkpoints (default on); CHECKPOINT buyrug'i (MODE va FLUSH_UNLOGGED variantlari)"
  - id: rogov
    note: "Kitobdagi checkpoint va WAL bo'limi (PostgreSQL 14 bo'yicha) umumiy tasavvur uchun; bu darsdagi har bir fakt 19 hujjati, xlog.c manba kodi va laboratoriya natijasi bilan qayta tekshirilgan"
quiz:
  - q: "Checkpoint tugadi, uning redo pozitsiyasi 0/5000000 (16 MB segmentlar). Qaysi WAL segmentlari endi crash recovery uchun kerak emas (arxivlash va slot yo'q deb faraz qiling)?"
    options:
      - "Hamma segmentlar: tugagan checkpoint barcha eski va joriy WAL'ni keraksiz qiladi"
      - "Redo pozitsiyasi turgan segmentdan oldingi hamma eski segmentlar kerak emas"
      - "Checkpoint yozuvi joylashgan segment: uning vazifasi yozuv bilan tugaydi"
      - "Hech qaysisi: WAL segmentlarini checkpoint emas, faqat VACUUM bo'shatadi"
    answer: 1
    explain: "Redo pozitsiyasigacha hamma o'zgarish data fayllarda, shuning uchun recovery shu pozitsiyadan boshlanadi. Undan oldingi segmentlar qayta ishlatiladi yoki o'chiriladi (arxivlash yoki replication slot ushlab turmasa). Redo pozitsiyasi joylashgan segment va undan keyingilari kerak bo'lib qoladi. WAL'ni VACUUM emas, checkpoint boshqaradi."
  - q: "Server log'ida har ~25 soniyada 'checkpoint starting: wal' va 'checkpoints are occurring too frequently (25 seconds apart)' chiqmoqda. checkpoint_timeout = 5min. Nima qilish kerak?"
    options:
      - "checkpoint_timeout ni 30 soniyaga tushirib, jadvalni logdagiga moslash"
      - "checkpoint_completion_target ni 0.1 ga tushirib, yozishni tezlatish"
      - "fsync ni o'chirish: checkpoint tez tugab, ogohlantirish yo'qoladi"
      - "max_wal_size ni oshirish: checkpoint'larni WAL hajmi boshlatyapti"
    answer: 3
    explain: "'starting: wal' checkpoint WAL hajmi tufayli boshlanganini bildiradi: yozuv yuki 5 daqiqalik intervaldan oldin max_wal_size'dan hisoblangan masofaga yetyapti. Davo: max_wal_size ni oshirish (shunda checkpoint'lar asosan vaqt bo'yicha bo'ladi). timeout'ni kamaytirish checkpoint'larni yanada ko'paytiradi. completion_target'ni kamaytirish I/O ni siqib, tig'izlashtiradi. fsync'ni o'chirish xavfsizlikni buzadi va bu muammoni hal qilmaydi."
  - q: "checkpoint_completion_target = 0.9 va checkpoint_timeout = 5min bo'lsa checkpointer qanday ishlaydi?"
    options:
      - "Iflos buffer'larni taxminan 4.5 daqiqaga bir tekis taqsimlab yozadi"
      - "Har bir checkpoint'ni 0.9 soniya ichida tugatishga harakat qiladi"
      - "Iflos buffer'larning 90% ini yozadi, qolganini keyingi checkpoint'ga qoldiradi"
      - "Har checkpoint oldidan 0.9 daqiqa kutib, keyin hammasini yozadi"
    answer: 0
    explain: "Parametr checkpoint yozuvini intervalning ulushi sifatida spread qiladi: 0.9 - intervalning 90% da tugatishga maqsad. Qolgan vaqt checkpoint'ning boshqa ishlari (fsync va yozuv) uchun zaxira. Qiymatni 1.0 qilish checkpoint'larning kechikishiga olib kelishi mumkin. Checkpoint tugaganda hamma iflos buffer yozilgan bo'lishi shart, 90% emas."
  - q: "Laboratoriyada unlogged jadvalga INSERT, so'ng oddiy CHECKPOINT: jadvalning iflos buffer'lari soni o'zgarmadi. Nega, va nima o'zgartiradi?"
    options:
      - "Checkpoint unlogged jadvalni buzib qo'ymaslik uchun uni har qanday holda o'tkazadi"
      - "pg_buffercache unlogged buffer holatini yangilamaydi; VACUUM esa yangilatadi"
      - "Oddiy CHECKPOINT ularni yozmaydi; CHECKPOINT (FLUSH_UNLOGGED) esa yozadi"
      - "Iflos buffer'larni checkpointer emas, background writer yozadi; uni sozlash kerak"
    answer: 2
    explain: "Unlogged jadval WAL yozmaydi va crash'dan keyin bo'shatiladi, shuning uchun checkpoint uning buffer'larini yozishga majbur emas. 19 dagi FLUSH_UNLOGGED opsiyasi buni so'rovga ko'ra yoqadi. Checkpointer logged jadvallarning hamma iflos buffer'ini yozadi, shuning uchun 'faqat background writer yozadi' degan fikr noto'g'ri."
  - q: "Quyidagilardan qaysi biri checkpoint_timeout ni 1 soatga ko'tarishning oqibati?"
    options:
      - "Crash'dan keyin tiklanish tezlashadi, chunki WAL'dagi ma'lumot yaxshiroq siqiladi"
      - "FPI'lar ko'payadi, chunki uzun intervalda sahifalar ko'proq marta 'toza' bo'ladi"
      - "Sezilarli o'zgarish bo'lmaydi: tiklash vaqti shared_buffers hajmiga bog'liq"
      - "FPI va fsync yuki kamayadi, lekin crash'dan keyin tiklanish uzayadi"
    answer: 3
    explain: "Hujjat: checkpoint'lar orasini ko'paytirish crash recovery vaqtini uzaytiradi (REDO ko'proq WAL'ni qayta o'ynaydi) va WAL uchun disk joyi ko'proq kerak bo'ladi, shu bilan birga FPI hajmi kamayadi, chunki sahifa checkpoint'dan keyin bir marta nusxa oladi. Tiklanish tezlashmaydi va FPI ko'paymaydi. Tiklash vaqti redo masofasiga bog'liq."
  - q: "max_wal_size = 1GB, checkpoint_completion_target = 0.9, segment 16 MB. Manba kodiga ko'ra WAL hajmi bo'yicha checkpoint necha segmentdan keyin so'raladi?"
    options:
      - "33 segment: 64 / (1 + 0.9), pastga yaxlitlab"
      - "64 segment: 1 GB to'liq to'lgan paytda so'raladi"
      - "32 segment: 64 / 2, ya'ni yarmi to'lgan paytda"
      - "57 segment: 64 x 0.9, pastga yaxlitlanadi"
    answer: 0
    explain: "CalculateCheckpointSegments: max_wal_size segmentlarda / (1 + checkpoint_completion_target), pastga yaxlitlanadi. Sabab: checkpoint davomida ham WAL yoziladi (target x checkpoint oralig'i), shuning uchun checkpoint boshlangandan tugaguncha umumiy WAL max_wal_size'dan oshmasligi kerak. Shuning uchun max_wal_size 'soft limit'."
task:
  title: "Checkpoint masofasi va unlogged buffer'lar"
  prompt: |
    Boshlang'ich kod `orders` (logged) va `scratch` (unlogged) jadvallarini to'ldiradi va `CHECKPOINT` qiladi. Ikkita muammo bor: (1) `scratch` ning iflos buffer'lari checkpoint'dan keyin ham yozilmay qoladi, (2) `answer` view'idagi `trigger_segments` noto'g'ri formula bilan hisoblangan.

    To'g'rilang:

    - checkpoint shunday bo'lsinki, `orders` va `scratch` jadvallarining hech bir buffer'i iflos qolmasin (19 da `CHECKPOINT` opsiya ro'yxatini qabul qiladi);
    - `answer` view'i bitta qator qaytarsin, ustuni `trigger_segments` (son): WAL hajmi bo'yicha checkpoint so'ralguncha bo'ladigan WAL segmentlari soni, `max_wal_size`, `wal_segment_size` va `checkpoint_completion_target` sozlamalaridan hisoblanadi: `max_wal_size` segmentlarda, `1 + checkpoint_completion_target` ga bo'linadi va pastga yaxlitlanadi.

    Tekshiruv buffer'lar holatini `pg_buffercache` dan, formulani esa sozlamalardan o'zi hisoblab solishtiradi.
  lang: sql
  starter: |
    create extension pg_buffercache;
    create table orders (id int primary key, status text not null);
    create unlogged table scratch (id int, payload text);
    insert into orders select g, 'new' from generate_series(1, 5000) g;
    insert into scratch select g, 'tmp' from generate_series(1, 5000) g;
    create table marks (step text, lsn pg_lsn);
    insert into marks select 'before', redo_lsn from pg_control_checkpoint();

    checkpoint;

    create view answer as
    select (pg_size_bytes(current_setting('max_wal_size'))
            / pg_size_bytes(current_setting('wal_segment_size')) / 2)::int as trigger_segments;

    select * from answer;
  solution: |
    create extension pg_buffercache;
    create table orders (id int primary key, status text not null);
    create unlogged table scratch (id int, payload text);
    insert into orders select g, 'new' from generate_series(1, 5000) g;
    insert into scratch select g, 'tmp' from generate_series(1, 5000) g;
    create table marks (step text, lsn pg_lsn);
    insert into marks select 'before', redo_lsn from pg_control_checkpoint();

    checkpoint (flush_unlogged);

    create view answer as
    select floor((pg_size_bytes(current_setting('max_wal_size'))
                  / pg_size_bytes(current_setting('wal_segment_size')))
                 / (1 + current_setting('checkpoint_completion_target')::numeric))::int as trigger_segments;

    select * from answer;
  solutionNotes: |
    - Oddiy `CHECKPOINT` unlogged jadvallarning iflos buffer'larini yozmaydi: ular WAL'siz va crash'dan keyin baribir bo'shatiladi. `CHECKPOINT (FLUSH_UNLOGGED)` shuni so'rovga ko'ra yoqadi. `pg_buffercache.isdirty` shuni ko'rsatadi.
    - Formula `xlog.c` dagi `CalculateCheckpointSegments`dan: `max_wal_size` segmentlarda (1024 MB / 16 MB = 64) `1 + checkpoint_completion_target` (1.9) ga bo'linadi va pastga yaxlitlanadi: 33. Starter 2 ga bo'ladi (32), bu noto'g'ri: target 0.9 emas, 1 deb olingan.
    - Sabab: checkpoint davomida ham WAL yoziladi (target x interval atrofida), shuning uchun checkpoint boshlanishidan tugashigacha hamma WAL `max_wal_size` dan oshmasligi kerak.
    - Formula sozlamalardan olinadi: `max_wal_size` yoki target o'zgarsa javob ham o'zgaradi, qattiq yozilgan 33 emas.
  checklist:
    - "CHECKPOINT shunday bo'lsinki, unlogged jadval buffer'lari ham yozilsin (FLUSH_UNLOGGED)"
    - "orders va scratch'da iflos buffer qolmasin"
    - "trigger_segments max_wal_size / segment hajmi / (1 + target) formulasi bilan hisoblansin"
    - "Natija pastga yaxlitlangan butun son (33)"
---

## Muammo

Ilovaning p99 kechikishi har besh daqiqada sakraydi. Grafik tekis, so'ngra bir daqiqa sekinlashuv, yana tekis. Server log'ida `checkpoint starting: time` va unga mos `checkpoint complete` qatorlari. Boshqa serverda boshqacha: log'da har yarim daqiqada `checkpoint starting: wal` va `checkpoints are occurring too frequently (24 seconds apart)` ogohlantirishi, WAL hajmi va disk yuki yuqori. Uchinchi hodisa: PostgreSQL crash bo'lib qayta yoqildi, ilova o'n daqiqa ulana olmadi, log'da `redo in progress` qatorlari.

Hammasi bitta mexanizmning ikki yoqlama ta'siri: checkpoint. U data fayllarni WAL bilan "tenglashtiradi", shu tufayli WAL'ni cheksiz saqlash va cheksiz qayta o'ynash shart bo'lmaydi. Lekin checkpoint iflos buffer'larni diskka yozadi: bu I/O. Tez-tez qilinsa I/O va full page image (74-dars) ko'payadi, kam qilinsa crash recovery uzayadi va WAL disk joyi ko'proq kerak. Bu dars checkpoint nima kafolatlashini, qanday ishlashini, qaysi sozlamalar qaysi tomonga tortishini va monitoring'da nimani ko'rishni beradi.

## Asosiy g'oya

### Nima kafolatlanadi

Checkpoint - WAL ketma-ketligidagi shunday nuqtaki, shu nuqtagacha yozilgan hamma ma'lumot data fayllarda ham mavjud. Redo pozitsiyasi (redo pointer) - checkpoint boshlanganda belgilangan LSN: crash'dan keyin recovery aynan shu LSN'dan boshlab WAL'ni qayta o'ynaydi (76-darsda). Redo pozitsiyasigacha hamma o'zgarish diskda bo'lgani uchun undan oldingi WAL segmentlari tiklash uchun kerak emas: ular qayta ishlatiladi (rename) yoki o'chiriladi. Arxivlash yoqilgan bo'lsa, ular avval arxivlanishi kerak (78-darsda).

Shunday qilib checkpoint ikki masalani hal qiladi: tiklash vaqtini chegaralaydi (REDO uzog'i bilan oxirgi checkpoint'dan beri yozilgan WAL) va `pg_wal` ni cheksiz o'sishdan saqlaydi.

### Checkpoint qadamlari

Checkpointer fon jarayoni (1-darsda) quyidagilarni bajaradi. Qadamlar `xlog.c` dagi `CreateCheckPoint` ketma-ketligi:

```mermaid
flowchart TD
    A["1. Redo pozitsiyasini belgilash: WAL'ga CHECKPOINT_REDO yozuvi"] --> B["2. Iflos buffer'larni yozish (spread) va SLRU: pg_xact, pg_multixact, pg_subtrans"]
    B --> C["3. Yozilgan fayllarni fsync"]
    C --> D["4. CHECKPOINT_ONLINE yozuvi WAL'ga, flush"]
    D --> E["5. pg_control'ga checkpoint pozitsiyasini yozish"]
    E --> F["6. Redo pozitsiyasidan oldingi WAL segmentlarini qayta ishlatish yoki o'chirish"]
```

Birinchi qadamda redo pozitsiyasi belgilanishi bilan `RedoRecPtr` yangilanadi. Shu paytdan boshlab, sahifa birinchi marta o'zgarsa, yana full page image yoziladi: sahifa "checkpoint'dan keyin birinchi marta" o'zgarayotgani redo pozitsiyasiga nisbatan aniqlanadi. Ikkinchi qadam eng uzoq: dirty buffer'lar tasodifiy joylarga yoziladi va `checkpoint_completion_target` bilan intervalga taqsimlanadi. Oxirida checkpoint yozuvining joyi `pg_control` faylida saqlanadi. Recovery avval shu faylni o'qiydi, so'ng checkpoint yozuvini, undan redo pozitsiyasini topadi.

Eslatma: checkpoint davomida backend'lar ishlayveradi va yangi o'zgarishlar WAL'ga yozilaveradi. Shuning uchun checkpoint yozuvining joyi redo pozitsiyasidan keyinda (laboratoriyada ko'ramiz).

### Qachon boshlanadi

- Vaqt: oxirgi checkpoint'dan `checkpoint_timeout` (default 5 daqiqa) o'tdi.
- WAL hajmi: oxirgi checkpoint'dan beri yozilgan WAL `max_wal_size` dan hisoblangan masofaga yetdi (pastda formula).
- `CHECKPOINT` buyrug'i (faqat superuser yoki `pg_checkpoint` roli).
- Server to'xtatilganda: shutdown checkpoint (immediate rejimdan tashqari), shuning uchun toza to'xtatishdan keyin recovery kerak bo'lmaydi.
- Ba'zi buyruqlar: `CREATE DATABASE` (`FILE_COPY` strategiyasi), `DROP DATABASE`, `ALTER DATABASE ... SET TABLESPACE`, `DROP TABLESPACE`, standby promote qilinganda, backup boshlanishida (78-79-darslarda).

Agar oxirgi checkpoint'dan beri WAL yozilmagan bo'lsa, hujjatga ko'ra navbatdagi checkpoint o'tkazib yuboriladi, `checkpoint_timeout` o'tgan bo'lsa ham.

## Chuqurroq: sozlamalar va ularning muvozanati

| Parametr | Default | Ma'nosi |
|---|---|---|
| `checkpoint_timeout` | 5min (30s - 1d) | Avtomatik checkpoint'lar orasidagi maksimal vaqt |
| `max_wal_size` | 1GB | WAL'ning checkpoint'lar orasida o'sishining "soft" chegarasi |
| `min_wal_size` | 80MB | Shu hajmgacha eski WAL doim qayta ishlatiladi, o'chirilmaydi |
| `checkpoint_completion_target` | 0.9 | Checkpoint yozuvini intervalning shu ulushiga yoyish |
| `checkpoint_flush_after` | Linux'da 256kB, boshqa joyda 0 | Shuncha yozilgandan keyin OS'ni diskka yuborishga undash |
| `checkpoint_warning` | 30s | WAL tufayli checkpoint'lar shundan tez-tez bo'lsa log'ga ogohlantirish |
| `log_checkpoints` | on | Har checkpoint haqida log qatori (yozilgan buffer, vaqt, masofa) |

Hammasi `sighup`: server qayta ishga tushmasdan `reload` bilan o'zgaradi.

### WAL hajmi bo'yicha masofa

`max_wal_size` "soft limit": yuklanish yuqori bo'lsa, arxivlash ishlamasa, `wal_keep_size` katta bo'lsa u oshib ketishi mumkin. Checkpoint qachon so'ralishini manba kodi (`CalculateCheckpointSegments`) aniqlaydi: `max_wal_size` segmentlarda `1 + checkpoint_completion_target` ga bo'linadi va pastga yaxlitlanadi. Sabab: checkpoint davomida ham WAL yoziladi, shuning uchun checkpoint boshlanishi va tugashi orasidagi WAL ham `max_wal_size` ichida bo'lishi kerak. Default'larda 1024 MB / 16 MB = 64 segment, 64 / 1.9 = 33.7, ya'ni 33 segment (528 MB) dan keyin checkpoint so'raladi. Demak default sozlamada WAL checkpoint'lari 1 GB da emas, yarim GB atrofida boshlanadi.

### Spread: nega checkpoint'ni cho'zamiz

Dirty buffer'larning hammasini bir zumda yozish disk navbatini to'ldiradi va so'rovlar kutadi. Shuning uchun checkpointer yozuvni vaqt bo'yicha taqsimlaydi: maqsad checkpoint'ni `checkpoint_timeout` ning `checkpoint_completion_target` ulushida (default 0.9, ya'ni 5 daqiqalik intervalda 4.5 daqiqa atrofida) yoki `max_wal_size` oshib ketishidan oldin tugatish, qaysi biri oldin bo'lsa. Hujjat qiymatni kamaytirishni tavsiya qilmaydi: checkpoint tez tugaydi, lekin yozuv I/O'si bir zumga siqiladi, so'ng kam yuklanadigan davr keladi. 1.0 ga yaqin qiymat esa checkpoint vaqtida tugamasligiga olib kelishi mumkin (checkpoint yana yozuvdan boshqa ishlarni ham qiladi), natijada kerakli WAL segmentlari soni kutilmagan o'zgaradi.

### Ikki yo'nalishdagi trade-off

`checkpoint_timeout` va `max_wal_size` ni kamaytirish: tezroq crash recovery (REDO kam WAL'ni o'ynaydi), lekin dirty sahifalar tez-tez yoziladi va, 74-darsda ko'rganimizdek, har checkpoint'dan keyin FPI sakrashi ko'payadi. Ko'paytirish: FPI va yozuv I/O kamayadi, lekin recovery uzayadi (hujjat shuni takror aytadi) va `pg_wal` kattaroq bo'ladi. Qoida bitta: avtomatik checkpoint'lar asosan vaqt bo'yicha bo'lsin (`starting: time`), WAL bo'yicha emas. Aks holda `max_wal_size` oshiriladi.

### WAL segmentlari soni

`pg_wal` dagi fayllar soni `min_wal_size`, `max_wal_size` va oldingi checkpoint davrlarida yozilgan WAL'dan (harakatlanuvchi o'rtacha) kelib chiqadi. Keraksiz bo'lib qolgan segment qayta nomlanib kelajakdagi segment bo'ladi (recycle), yoki o'chiriladi. Arxivlash orqada qolsa, `archive_command` yiqilsa yoki sekin replication slot bo'lsa, segmentlar o'chirilmay to'planadi (73-dars). Ya'ni `pg_wal` katta bo'lganda sabab doim ham checkpoint sozlamasi emas.

### Checkpoint ma'lumoti: log_checkpoints va pg_stat_checkpointer

`log_checkpoints` (default on) checkpoint tugaganda bitta qator yozadi. Uning shakli (manba kodidagi format, qiymatlar o'rniga belgilar):

```text
checkpoint complete: wrote N buffers (P%), wrote N SLRU buffers; N WAL file(s) added, N removed, N recycled;
write=X s, sync=X s, total=X s; sync files=N, longest=X s, average=X s;
distance=N kB, estimate=N kB; lsn=A/B, redo lsn=A/B
```

`write` dirty buffer'larni yozish vaqti, `sync` fsync vaqti, `distance` oldingi checkpoint'dan beri yozilgan WAL, `estimate` esa kelgusi hisob uchun harakatlanuvchi o'rtacha. Xuddi shu hisoblagichlar `pg_stat_checkpointer` view'ida kumulyativ: `num_timed` (vaqt bo'yicha), `num_requested` (so'rov bo'yicha: WAL hajmi, `CHECKPOINT`), `num_done` (haqiqatan bajarilganlari: idle bo'lsa checkpoint o'tkazib yuboriladi va faqat birinchi ikkita hisoblagichda qoladi), `write_time`, `sync_time` va `buffers_written`. Standby'da shunga o'xshash restartpoint'lar bor (82-darsda).

## Misol: laboratoriyada checkpoint

Avval sozlamalar va WAL masofasi formulasi. Laboratoriyada ikki sozlama real server default'idan farq qiladi: `log_checkpoints` off, `checkpoint_flush_after` 0 (hujjatda default on va Linux'da 256kB): bu PGlite'ning sozlamasi, qolganlari hujjat default'lari.

```pg run
select name, setting, unit, context
from pg_settings
where name in ('checkpoint_timeout', 'max_wal_size', 'min_wal_size', 'checkpoint_completion_target', 'checkpoint_warning', 'checkpoint_flush_after', 'log_checkpoints', 'wal_segment_size')
order by name;

select pg_size_bytes(current_setting('max_wal_size')) / pg_size_bytes(current_setting('wal_segment_size')) as max_wal_segments,
       floor((pg_size_bytes(current_setting('max_wal_size')) / pg_size_bytes(current_setting('wal_segment_size')))
             / (1 + current_setting('checkpoint_completion_target')::numeric)) as segments_before_wal_checkpoint;
```

```text
 name                         | setting  | unit | context
------------------------------+----------+------+----------
 checkpoint_completion_target | 0.9      | NULL | sighup
 checkpoint_flush_after       | 0        | 8kB  | sighup
 checkpoint_timeout           | 300      | s    | sighup
 checkpoint_warning           | 30       | s    | sighup
 log_checkpoints              | off      | NULL | sighup
 max_wal_size                 | 1024     | MB   | sighup
 min_wal_size                 | 80       | MB   | sighup
 wal_segment_size             | 16777216 | B    | internal
(8 rows)

 max_wal_segments | segments_before_wal_checkpoint
------------------+--------------------------------
 64               | 33
(1 row)
```

`unit` ustuni `checkpoint_timeout` uchun `s` (300 soniya = 5 daqiqa), `max_wal_size` uchun `MB`. Ikkinchi so'rov yuqoridagi formulani qo'llaydi: 64 segment, ammo checkpoint 33 segmentdan keyin so'raladi.

Endi checkpoint amalda. Jadvalga 20000 qator yozamiz, `pg_buffercache` bilan uning iflos buffer'larini sanaymiz, `CHECKPOINT` qilamiz, `pg_control_checkpoint()` bilan redo pozitsiyasi oldinga siljiganini tekshiramiz va WAL'dagi checkpoint yozuvlarini ko'ramiz.

```pg run
create extension pg_walinspect;
create extension pg_buffercache;
create table orders (id int primary key, status text not null, total numeric(10,2));
insert into orders select g, 'new', g from generate_series(1, 20000) g;
create temp table marks (step text, redo_lsn pg_lsn, insert_lsn pg_lsn);
insert into marks select 'before', redo_lsn, pg_current_wal_insert_lsn() from pg_control_checkpoint();

select count(*) filter (where isdirty and relfilenode = pg_relation_filenode('orders')) > 0 as orders_dirty_before
from pg_buffercache;

checkpoint;

select count(*) filter (where isdirty and relfilenode = pg_relation_filenode('orders')) as orders_dirty_after
from pg_buffercache;

select c.redo_lsn > m.redo_lsn as redo_moved_forward, c.checkpoint_lsn > c.redo_lsn as checkpoint_after_redo
from pg_control_checkpoint() c, marks m where m.step = 'before';

select r.resource_manager, r.record_type, r.record_length
from marks m, pg_get_wal_records_info(m.insert_lsn, 'FFFFFFFF/FFFFFFFF') r
where r.record_type like 'CHECKPOINT%' order by r.start_lsn;
```

```text
 orders_dirty_before
---------------------
 t
(1 row)

 orders_dirty_after
--------------------
 0
(1 row)

 redo_moved_forward | checkpoint_after_redo
--------------------+-----------------------
 t                  | t
(1 row)

 resource_manager | record_type       | record_length
------------------+-------------------+---------------
 XLOG             | CHECKPOINT_REDO   | 30
 XLOG             | CHECKPOINT_ONLINE | 122
(2 rows)
```

`CHECKPOINT` dan oldin jadvalning iflos buffer'lari bor (`INSERT` yozuvi WAL'da, sahifalar esa hali shared buffers'da), keyin 0: checkpointer hammasini diskka yozdi. `pg_control` dagi redo pozitsiyasi oldingi checkpoint'dan oldinga siljidi. `checkpoint_lsn` (checkpoint yozuvi) `redo_lsn` dan keyin: ular orasida checkpoint davomida yozilgan boshqa yozuvlar bo'lishi mumkin. WAL'da ikki yozuv bor: `CHECKPOINT_REDO` (30 bayt, redo pozitsiyasini belgilaydi) va `CHECKPOINT_ONLINE` (122 bayt, checkpoint yozuvi: unda keyingi o'tishda recovery'ga kerak bo'ladigan holat bor). Server to'xtaganda esa `CHECKPOINT_SHUTDOWN` yozuvi yoziladi.

19 da `CHECKPOINT` opsiyalar ro'yxatini qabul qiladi (release notes): `MODE { FAST | SPREAD }` va `FLUSH_UNLOGGED`. Buyruq default'da tez checkpoint (FAST) qiladi, ya'ni yozuvni cho'zmaydi; `MODE SPREAD` avtomatik checkpoint kabi taqsimlaydi. `FLUSH_UNLOGGED` unlogged jadvallarning iflos buffer'larini ham yozadi: odatda ularga tegilmaydi.

```pg run
create extension pg_buffercache;
create unlogged table scratch_events (id int, payload text);
insert into scratch_events select g, 'e' from generate_series(1, 20000) g;

select count(*) filter (where isdirty) as dirty_before
from pg_buffercache where relfilenode = pg_relation_filenode('scratch_events');

checkpoint;

select count(*) filter (where isdirty) as dirty_after_plain
from pg_buffercache where relfilenode = pg_relation_filenode('scratch_events');

checkpoint (flush_unlogged);

select count(*) filter (where isdirty) as dirty_after_flush_unlogged
from pg_buffercache where relfilenode = pg_relation_filenode('scratch_events');
```

```text
 dirty_before
--------------
 89
(1 row)

 dirty_after_plain
-------------------
 89
(1 row)

 dirty_after_flush_unlogged
----------------------------
 0
(1 row)
```

Oddiy `CHECKPOINT` unlogged jadvalning 89 iflos buffer'iga tegmadi: jadval crash'dan keyin baribir bo'shatiladi, uni diskka yozish shart emas (80-darsda). `FLUSH_UNLOGGED` bilan hammasi yozildi.

### Mashq: checkpoint masofasi va unlogged buffer'lar

Starter ikki jadvalni to'ldiradi va oddiy `CHECKPOINT` qiladi. `scratch` buffer'lari iflos qoladi, `answer` view'i esa formulada `1 + target` o'rniga 2 ga bo'ladi. Ikkalasini to'g'rilang.

```pg run
create extension pg_buffercache;
create table orders (id int primary key, status text not null);
create unlogged table scratch (id int, payload text);
insert into orders select g, 'new' from generate_series(1, 5000) g;
insert into scratch select g, 'tmp' from generate_series(1, 5000) g;
create table marks (step text, lsn pg_lsn);
insert into marks select 'before', redo_lsn from pg_control_checkpoint();

checkpoint;

create view answer as
select (pg_size_bytes(current_setting('max_wal_size'))
        / pg_size_bytes(current_setting('wal_segment_size')) / 2)::int as trigger_segments;

select * from answer;
```

```pg test
select 'orders''da iflos buffer qolmagan' as test,
       (select count(*) from pg_buffercache where isdirty and relfilenode = pg_relation_filenode('orders')) = 0 as ok;
select 'scratch (unlogged)da iflos buffer qolmagan' as test,
       (select count(*) from pg_buffercache where isdirty and relfilenode = pg_relation_filenode('scratch')) = 0 as ok;
select 'redo pozitsiyasi oldinga siljigan' as test,
       (select redo_lsn from pg_control_checkpoint()) > (select lsn from marks where step = 'before') as ok;
select 'trigger_segments formula bo''yicha' as test,
       (select trigger_segments from answer) =
       floor((pg_size_bytes(current_setting('max_wal_size')) / pg_size_bytes(current_setting('wal_segment_size')))
             / (1 + current_setting('checkpoint_completion_target')::numeric)) as ok;
select 'trigger_segments default sozlamalarda 33' as test,
       (select trigger_segments from answer) = 33 as ok;
```

## Qachon qo'llamaslik kerak

- `checkpoint_timeout` ni 30 soniyaga tushirib "tezroq recovery" olishga urinmang: har checkpoint iflos sahifalarni yozadi va keyingi o'zgarishlar yana FPI talab qiladi, WAL va I/O oshadi. Tiklash vaqti ma'lum maqsad bo'lsa, uni o'lchang (76-dars), faqat keyin sozlang.
- `checkpoint_timeout` ni 1 kun qilib "I/O ni kamaytirish" ham xavfli: crash'dan keyin kun bo'yi yozilgan WAL'ni o'ynashingiz kerak bo'ladi. Hujjat intervalni oshirish crash recovery vaqtini uzaytirishini ochiq aytadi.
- `checkpoint_completion_target` ni 1.0 ga yaqinlashtirmang, 0.9 dan kamaytirmang. Birinchisi vaqtida tugamaslik xavfini, ikkinchisi I/O siqilishini beradi.
- `CHECKPOINT` ni dastur kodidan har so'rovdan keyin chaqirmang. Bu "normal ishlash uchun mo'ljallanmagan" buyruq: u hamma iflos buffer'ni yozadi va keyin FPI sakrashini keltiradi. Uni backup, upgrade yoki sinov oldidan ishlatish o'rinli.
- "Checkpoint kam bo'lsin" uchun `max_wal_size` ni diskka sig'maydigan qiymatga ko'tarmang. Bu soft limit: arxivlash yiqilsa u oshib ketadi, shuning uchun disk zaxirasi qoldiring.
- Laboratoriyada checkpoint vaqtini yoki log'ini taqqoslamang: PGlite'da bitta jarayon, `log_checkpoints` off, I/O sekinlashtirish (spread) yo'q.

## Production'da

- `pg_stat_checkpointer`: `num_requested` ning `num_timed` ga nisbati. Requested ulushi katta bo'lsa (checkpoint'lar WAL hajmi tufayli boshlanmoqda), `max_wal_size` ni oshiring. Hisoblagichlar kumulyativ: ikki o'lchov orasidagi farqni oling. `write_time` va `sync_time` checkpoint'ning qayerda vaqt sarflashini ko'rsatadi: `sync_time` katta bo'lsa fsync qimmat (disk yoki OS yozuv navbati).
- `log_checkpoints` yoqilgan holda qoldiring: `distance` ga qarab `max_wal_size` hajmini tanlang. Agar `distance` doim `max_wal_size` ga yaqin bo'lsa va log'da `starting: wal` ko'p bo'lsa, `max_wal_size` oshirish kerak. `checkpoint_warning` (30s) ogohlantirishi shu holat belgisi.
- `pg_control_checkpoint()`: `redo_lsn` va `checkpoint_lsn` ning vaqti. `pg_current_wal_lsn() - redo_lsn` - hozirgi tiklash masofasi: crash bo'lsa shuncha WAL'ni qayta o'ynashga to'g'ri keladi. Bu qiymatni monitoring'ga qo'ying.
- Checkpoint tez-tez bo'lsa va WAL bo'yicha FPI ulushi katta bo'lsa (`pg_stat_wal.wal_fpi_bytes`, 74-dars), intervalni ko'paytirish va `wal_compression` yordam beradi.
- Sozlamalar `sighup`: o'zgarishdan keyin `select pg_reload_conf();` yetadi. Reja: `max_wal_size` ni birinchi o'zgartiring, `checkpoint_timeout` ni oxirgi navbatda va tiklash vaqti talabiga ko'ra.

## Xulosa

- Checkpoint redo pozitsiyasigacha hamma o'zgarish data fayllarda ekanini kafolatlaydi: recovery shu pozitsiyadan boshlanadi, undan oldingi WAL qayta ishlatiladi yoki o'chiriladi.
- Qadamlar: redo pozitsiyasini belgilash, iflos buffer'larni spread yozish, fsync, checkpoint yozuvi, `pg_control`ni yangilash, eski WAL'ni tozalash. Checkpoint davomida ham backend'lar ishlaydi.
- Trigger: `checkpoint_timeout` (5 daqiqa), WAL hajmi (`max_wal_size` / (1 + `checkpoint_completion_target`) segment: default'da 33 segment), `CHECKPOINT`, shutdown. Yozilgan WAL bo'lmasa checkpoint o'tkazib yuboriladi.
- Interval kichik: tez recovery, lekin ko'proq I/O va FPI. Interval katta: kam I/O, lekin sekin recovery va katta `pg_wal`. Maqsad: checkpoint'lar asosan vaqt bo'yicha bo'lsin.
- Standart `CHECKPOINT` unlogged jadvallarni yozmaydi; 19 da `CHECKPOINT (FLUSH_UNLOGGED)` va `MODE SPREAD` opsiyalari bor.
- Monitoring: `pg_stat_checkpointer` (`num_requested` / `num_timed`, `write_time`, `sync_time`), `log_checkpoints`, `pg_control_checkpoint()`. Keyingi dars: crash recovery, REDO aynan qanday ishlaydi.
