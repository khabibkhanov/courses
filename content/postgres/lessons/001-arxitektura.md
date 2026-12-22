---
n: 1
slug: arxitektura
title: "Kurs, laboratoriya va PostgreSQL arxitekturasi: postmaster, backend va fon jarayonlari"
summary: "Kursning tuzilishi va brauzerdagi laboratoriya (PostgreSQL 19 PGlite orqali, uning cheklovlari bilan). PostgreSQL arxitekturasi: postmaster har ulanishga alohida backend process fork qiladi, fon jarayonlari (checkpointer, background writer, WAL writer, autovacuum launcher, io worker) ularsiz ishlaydi, hamma jarayon shared memory ni bo'lishadi, work_mem esa har backend'da lokal. pg_stat_activity.backend_type va ps orqali ko'rish, PGlite nega faqat bitta jarayon ko'rsatishi."
duration: 50
sources:
  - id: pg-arch
    note: "Tutorial 'Architectural Fundamentals': client/server modeli, server jarayoni (postgres) har ulanish uchun yangi jarayonni fork qiladi, shundan keyin mijoz va yangi jarayon bevosita gaplashadi, nazoratchi jarayon esa doim ishlab turadi"
  - id: pg-overview
    note: "Internals bo'limi 'How Connections Are Established': 'process per user' modeli, postmaster supervisor sifatida TCP/IP portni tinglaydi va har so'rovga backend yaratadi, backend'lar o'zaro semaphore va shared memory orqali bog'lanadi"
  - id: rogov
    note: "Kitobning arxitektura haqidagi qismi (PostgreSQL 14 bo'yicha) jarayonlar va umumiy xotira g'oyasi uchun fon sifatida; bu darsdagi har bir fakt PostgreSQL 19 hujjati, manba kodi va laboratoriya natijasi bilan qayta tekshirilgan"
quiz:
  - q: "Mijoz PostgreSQL serveriga ulandi. Ulanish o'rnatilgandan keyin so'rovlarni kim bajaradi?"
    options:
      - "Postmaster o'zi: hamma ulanish so'rovlarini navbatga qo'yib, bittalab bajaradi"
      - "Postmaster fork qilgan, shu ulanishga ajratilgan alohida backend jarayoni"
      - "Thread pool: oldindan tayyorlangan oqimlardan biri har so'rovga alohida biriktiriladi"
      - "Fon jarayonlaridan biri, masalan WAL writer: u sessiyani o'z zimmasiga oladi"
    answer: 1
    explain: "PostgreSQL 'process per user' modelida ishlaydi: har bir mijoz aynan bitta backend jarayoniga ulanadi, uni postmaster fork qiladi. Postmaster so'rovni o'zi bajarmaydi, u nazoratchi. Server o'zining thread pool'ini ham saqlamaydi (pool kerak bo'lsa, u tashqarida, masalan PgBouncer, 93-darsda). Fon jarayonlari mijoz sessiyasiga xizmat qilmaydi."
  - q: "Production'da bitta backend jarayoni segmentation fault bilan o'ldi. restart_after_crash o'zgartirilmagan. Nima ro'y beradi?"
    options:
      - "Faqat shu ulanish uziladi: jarayonlar alohida bo'lgani uchun qolgan sessiyalar ishlayveradi"
      - "Postmaster ham butunlay to'xtaydi: serverni administrator qo'lda qayta ishga tushirishi kerak bo'ladi"
      - "Hech narsa sezilmaydi: postmaster o'sha backend'ni qayta tug'diradi va sessiya davom etaveradi"
      - "Postmaster qolgan jarayonlarni to'xtatib, serverni qayta initsializatsiya qiladi: hamma uziladi"
    answer: 3
    explain: "Jarayonlar alohida, lekin shared memory umumiy. Halok bo'lgan backend umumiy tuzilmalarni yarim o'zgartirgan holatda qoldirgan bo'lishi mumkin, shuning uchun postmaster boshqa jarayonlarni to'xtatib, serverni qayta initsializatsiya qiladi (restart_after_crash default'da on). 'Faqat shu ulanish uziladi' degan fikr intuitiv, lekin shared memory borligini hisobga olmaydi."
  - q: "Laboratoriyada pg_stat_activity faqat bitta qator qaytardi: backend_type = 'standalone backend'. Checkpointer yoki autovacuum launcher nega ko'rinmaydi?"
    options:
      - "PGlite bitta jarayonli standalone rejimda ishlaydi: unda postmaster, fon jarayonlari yo'q"
      - "Checkpointer va autovacuum launcher superuser'ga ko'rinadi, laboratoriya roli esa oddiy"
      - "pg_stat_activity client backend'larni ko'rsatadi, fon jarayonlari esa boshqa view'da turadi"
      - "PostgreSQL 19 da checkpointer olib tashlangan: uning ishini backend'lar o'zlari bajaradi"
    answer: 0
    explain: "Real serverda pg_stat_activity fon jarayonlarini ham ko'rsatadi (hujjatdagi backend_type ro'yxatida checkpointer, background writer, walwriter, autovacuum launcher bor). Laboratoriyada ular yo'qligining sababi: PGlite WASM ichida bitta jarayon bo'lib ishlaydi. Superuser sharti esa uydirma, checkpointer 19 da ham bor."
  - q: "Sessiyada SET work_mem = '64MB' bajarildi. Bu qaysi jarayonlarga ta'sir qiladi?"
    options:
      - "Hamma backend'larga: sozlama shared memory'da saqlanadi va barcha sessiya uni o'qiydi"
      - "Hech qaysisiga: SET qiymati faqat server qayta ishga tushirilgandan keyin kuchga kiradi"
      - "Faqat shu sessiyaning backend'iga: work_mem har backend uchun alohida amal qiladigan qiymat"
      - "Faqat fon jarayonlariga: katta sort va hash xotirasini aynan o'shalar ishlatadi"
    answer: 2
    explain: "work_mem contexti user: uni sessiya o'zi o'zgartiradi va qiymat faqat shu backend'da amal qiladi. Aksincha shared_buffers contexti postmaster, uni faqat server ishga tushishida o'qiladi. Muhim oqibat: work_mem chegarasi har operatsiyaga va har backend'ga alohida, shuning uchun ulanishlar soni ko'paysa umumiy xotira sarfi ham ko'payadi."
  - q: "Quyidagi juftliklardan qaysi biri fon jarayonlarining vazifasini to'g'ri tasvirlaydi?"
    options:
      - "Background writer checkpoint bajaradi, checkpointer esa WAL buffer'ni muntazam diskka yozadi"
      - "WAL writer dead tuple'larni jadvaldan tozalaydi, autovacuum launcher esa WAL'ni diskka yozadi"
      - "Postmaster mijoz so'rovlarini o'zi bajaradi, backend jarayoni esa yangi ulanishlarni qabul qiladi"
      - "Checkpointer checkpoint qiladi, WAL writer WAL'ni yozadi, bgwriter esa iflos sahifalarni yozadi"
    answer: 3
    explain: "Checkpoint'ni checkpointer bajaradi, WAL'ni WAL writer yozadi, background writer iflos sahifalarni kichik porsiyalarda yozadi, dead tuple'ni esa VACUUM tozalaydi (uni autovacuum worker ishga tushiradi, launcher faqat koordinatsiya qiladi). Vazifalarni bu jarayonlar orasida almashtirgan juftliklar noto'g'ri. Postmaster va backend haqidagi juftlikda ham rollar almashgan: ulanishlarni postmaster qabul qiladi, so'rovlarni backend bajaradi."
  - q: "Darsda ikki tranzaksiya bir qatorni bir vaqtda yangilab, ikkinchisi kutib qolishini ko'rsatish kerak. Laboratoriyada buni qanday ifodalaymiz?"
    options:
      - "Ikkita ```pg run blok yozamiz: brauzer ularni parallel ishga tushirib, kutishni ko'rsatadi"
      - "Sessiya A / Sessiya B jadvali va ishga tushirilmaydigan sql bloklar bilan"
      - "Bitta blokda pg_sleep chaqiramiz: shu payt ikkinchi tranzaksiya qator lock'ini kutib qoladi"
      - "BEGIN ni ikki marta ketma-ket yozamiz: bu ikki sessiya ochib, ikkinchisini kuttiradi"
    answer: 1
    explain: "Laboratoriyada bitta backend va bitta sessiya bor, buyruqlar ketma-ket bajariladi. Bitta sessiya o'zini kuta olmaydi, ikkinchi BEGIN esa shunchaki ogohlantirish beradi. Shuning uchun kurs konkurent holatlarni vaqt bo'yicha jadval ya'ni Sessiya A va Sessiya B ustunlari bilan, hamda ishga tushirilmaydigan sql bloklar bilan ko'rsatadi, bitta sessiyada ko'rinadigan narsalarni esa (masalan xmax) laboratoriyada."
task:
  title: "Server haqida javob view'si"
  prompt: |
    Boshlang'ich kod `answer` view'sini yaratadi, lekin undagi ikki ustun noto'g'ri. Uni to'g'rilang: view bitta qator qaytarsin, ustunlari shunday bo'lsin:

    - `max_connections` (integer): `max_connections` sozlamasi;
    - `shared_buffers_mb` (integer): `shared_buffers` hajmi megabaytlarda (128MB bo'lsa, 128);
    - `my_backend_type` (text): sizning sessiyangiz backend turi, `pg_stat_activity` dan o'z `pg_backend_pid()` qatori bo'yicha olinadi;
    - `io_method` (text): `io_method` sozlamasi.

    Qiymatlar qo'lda yozilmasligi kerak: ular katalogdan (`pg_settings`, `current_setting`, `pg_stat_activity`) olinadi. Tekshiruv view'ni shu bazaning o'z sozlamalari bilan solishtiradi.
  lang: sql
  starter: |
    create view answer as
    select
      current_setting('max_connections')::int as max_connections,
      (select setting::int from pg_settings where name = 'shared_buffers') as shared_buffers_mb,
      'client backend'::text as my_backend_type,
      current_setting('io_method') as io_method;

    select * from answer;
  solution: |
    create view answer as
    select
      current_setting('max_connections')::int as max_connections,
      (pg_size_bytes(current_setting('shared_buffers')) / 1024 / 1024)::int as shared_buffers_mb,
      (select backend_type from pg_stat_activity where pid = pg_backend_pid()) as my_backend_type,
      current_setting('io_method') as io_method;

    select * from answer;
  solutionNotes: |
    - `pg_settings.setting` `shared_buffers` uchun 8kB'li bloklar sonini beradi (`unit` ustuni `8kB`). Starter'dagi 16384 shu sababli megabayt emas. `current_setting('shared_buffers')` esa '128MB' ko'rinishidagi matn qaytaradi, uni to'g'ridan-to'g'ri `::int` ga o'tkazib bo'lmaydi.
    - `pg_size_bytes()` '128MB' matnini baytga aylantiradi; 1024 ga ikki marta bo'lsak megabayt chiqadi. Natija laboratoriyaning `shared_buffers` qiymatiga mos kelib, uning o'zgarishiga ham moslashadi.
    - `my_backend_type` ni qo'lda 'client backend' deb yozish xato: laboratoriyada sessiya `standalone backend`. To'g'ri yo'l: `pg_stat_activity` dan o'z jarayoningizning qatorini `pid = pg_backend_pid()` bilan topish.
    - View har chaqirilganda qiymatlarni qayta hisoblaydi, shuning uchun bu javob real serverda ham (u yerda `client backend` chiqadi) o'sha so'rovning o'zi bilan to'g'ri ishlaydi.
  checklist:
    - "answer view'i bitta qator qaytaradi"
    - "shared_buffers_mb 128 (blok soni emas, megabayt)"
    - "my_backend_type pg_stat_activity dan o'z pid bo'yicha olingan, qo'lda yozilmagan"
    - "Hech bir qiymat qattiq yozilmagan: hammasi katalogdan olinadi"
---

## Muammo

Ertalab ilova xato bera boshladi: `FATAL: sorry, too many clients already`. Servisning 40 ta nusxasi bor, har birining ulanish pool'i 5 ta, jami 200 ta ulanish, `max_connections` esa 100. Siz limitni 1000 ga ko'tarasiz, xato yo'qoladi, lekin kechqurun server xotirasi tugab, so'rovlar sekinlashadi. Yana bir hodisa: bitta so'rov server jarayonini halok qildi va hamma ulanishlar bir lahzada uzildi, garchi boshqa sessiyalar bu so'rovga aloqasi yo'q edi.

Uchala hodisaning ildizi bitta: PostgreSQL ko'p jarayonli tizim. Har ulanish alohida operatsion tizim jarayoni, jarayonlar umumiy xotirani bo'lishadi, bundan tashqari mijozlarga aloqasi yo'q fon jarayonlari ishlab turadi. Bu rasmni bilmasdan `max_connections`, `shared_buffers` yoki `work_mem` ni oqilona sozlab bo'lmaydi. Bu dars shu rasmni beradi va kursning o'zi, uni o'qish usuli va laboratoriya bilan tanishtiradi.

## Asosiy g'oya

### Kurs qanday o'qiladi

Kurs ichki tuzilishdan boshlab quriladi va har bosqich oldingisiga tayanadi. Avval saqlash qatlami: sahifa, tuple, TOAST, buffer manager (2-modul). Ular ustida MVCC: tranzaksiya ID, snapshot, ko'rinish qoidalari va izolyatsiya darajalari. MVCC o'zi dead tuple qoldiradi, shuning uchun keyingi modul VACUUM va autovacuum. Keyin indekslar (B-tree va boshqalar), ularni ishlatish qarorini qabul qiladigan query planner, so'ng qulflar va konkurentlik. Oxirgi uchta blok: WAL va tiklash, replikatsiya va masshtablash, production amaliyoti. Bu modul esa umumiy xaritani beradi: jarayonlar, xotira, katalog, diskdagi fayllar.

Har dars bir xil tartibda yoziladi: production'da ko'rinadigan muammo, mexanizmning g'oyasi, ichki tafsilot, laboratoriyada isbot, qachon qo'llamaslik kerak, production'da nimani kuzatish va qisqa xulosa. Oxirida quiz va bitta amaliy mashq bor. Kurs PostgreSQL 19 bo'yicha, har bir parametr va xatti-harakat 19 hujjati yoki manba kodi bilan tekshirilgan.

### Laboratoriya

Darslardagi `pg run` bloklari brauzerning o'zida ishlaydi: haqiqiy PostgreSQL 19 kodi, WebAssembly'ga kompilyatsiya qilingan PGlite orqali. Bilish kerak bo'lgan qoidalar:

- Har ishga tushirishda yangi, bo'sh baza yaratiladi. Blok o'ziga kerakli jadvallarni o'zi yaratadi va to'ldiradi (odatda `generate_series` bilan), bloklar bir-biriga bog'liq emas.
- Buyruqlar `psql` kabi bittadan yuboriladi, har biri o'z tranzaksiyasida. Xatodan keyin keyingi buyruqlar bajarilaveradi, xato chiqishda `ERROR: ...` bo'lib ko'rinadi.
- Sessiya bitta. Shuning uchun lock kutish, deadlock yoki izolyatsiya anomaliyalari kabi ikki sessiyali holatlarni laboratoriyada ko'rsatib bo'lmaydi: ularni vaqt bo'yicha Sessiya A / Sessiya B jadvali va oddiy `sql` bloklar bilan yozamiz. Bitta sessiyada ko'rinadigan narsalar (`xmin`, `xmax`, savepoint, o'z qulflaringiz) esa laboratoriyada.
- Extension'lar: `pageinspect`, `pg_walinspect`, `pg_visibility`, `pg_buffercache`, `pg_freespacemap`, `amcheck`, `pg_trgm`, `btree_gin`, `btree_gist`, `hstore`, `citext`, `pgcrypto` va boshqalar mavjud; ishlatishdan oldin `CREATE EXTENSION nom;` yoziladi. `pgstattuple`, `pg_stat_statements`, `auto_explain`, `postgres_fdw`, `pg_prewarm` yo'q: ular haqidagi darslarda real server natijasi emas, hujjatdagi tavsif beriladi.
- Vaqt, `now()`, `random()` kabi o'zgaruvchan qiymatlar chiqishga qo'yilmaydi, shunda natija har safar bir xil. PGlite'da o'lchangan millisekundlarni real server tezligi deb o'ylamang.

Eng muhim cheklov: laboratoriyada bitta jarayon bor. Birinchi darsning o'zi aynan shu jarayonlar haqida, shuning uchun quyida laboratoriya real serverdan qanday farq qilishini aniq ko'rasiz.

### Postmaster va backend jarayonlari

PostgreSQL serverini ishga tushirganingizda birinchi bo'lib postmaster jarayoni boshlanadi. U instance'ning ildizi: portni tinglaydi, fon jarayonlarini ishga tushiradi va kuzatib turadi, mijoz ulanganda yangi backend process yaratadi. Hujjatda bu "process per user" modeli deb ataladi: har mijoz aynan bitta backend'ga ulanadi.

```mermaid
flowchart TD
    C1["Mijoz 1"] --> B1["backend 1"]
    C2["Mijoz 2"] --> B2["backend 2"]
    P["postmaster"] -- "fork" --> B1
    P -- "fork" --> B2
    P -- "ishga tushiradi" --> BG["fon jarayonlari: checkpointer, background writer, WAL writer, autovacuum launcher, io worker"]
    B1 <--> SM[("shared memory")]
    B2 <--> SM
    BG <--> SM
```

Postmaster ulanishni tinglaydi, `fork()` qiladi, shundan keyin mijoz va yangi jarayon bevosita gaplashadi: postmaster so'rovlarni ko'rmaydi ham, bajarmaydi ham. Backend so'rovni qabul qiladi, parse qiladi, reja tuzadi, bajaradi va natijani mijozga qaytaradi (bu yo'l 2-darsda). Mijoz uzilganda backend tugaydi. Bu loyihaning oqibatlari:

- Izolyatsiya: bir backend'dagi xato odatda faqat o'zining lokal xotirasini buzadi. Uning narxi esa har ulanish uchun bitta jarayon: xotira, fork vaqti, kontekst almashinuvi. Shuning uchun "minglab ulanish ochaveraylik" yo'li ishlamaydi va connection pooling kerak bo'ladi (6- va 93-darslarda).
- `max_connections` (default 100) ulanish uyalari sonini belgilaydi. Uyalar tugagach, yangi mijoz `sorry, too many clients already` oladi. Hujjatga ko'ra bu parametr katta qilinsa, shared memory'ning ba'zi qismlari ham kattalashadi.
- Hamma jarayon umumiy xotirani bo'lishgani uchun, bitta backend halok bo'lsa, postmaster qolganlarni to'xtatadi va serverni qayta initsializatsiya qiladi (`restart_after_crash`, default on). Mijozlar uchun bu hamma ulanishlarning uzilishi.

### Fon jarayonlari

Mijozlarsiz ham ishlaydigan jarayonlar bor. Ularning asosiylari:

- **checkpointer** checkpoint'larni bajaradi: shared memory'dagi iflos sahifalarni diskka yozib, tiklash nuqtasini belgilaydi (75-darsda). Intervalni `checkpoint_timeout` (default 5 daqiqa) belgilaydi.
- **background writer** iflos sahifalarni doimiy, kichik porsiyalarda yozadi, shunda backend'larga yangi sahifa uchun joy bo'shatish kerak bo'lganda kutmaydi. Har davradan keyin `bgwriter_delay` (default 200 ms) uxlaydi (14-darsda).
- **WAL writer** WAL buffer'dagi yozuvlarni diskka yozadi (default'da har `wal_writer_delay` = 200 ms, 73-darsda).
- **autovacuum launcher** autovacuum'ni koordinatsiya qiladi: kerak jadvallar uchun autovacuum worker'larni ishga tushiradi. Bir vaqtda ishlaydigan worker'lar soni `autovacuum_max_workers` (default 3) bilan cheklangan (31-darsda).
- **io worker** PostgreSQL 19 da `io_method` default'da `worker`: asinxron I/O alohida jarayonlar orqali bajariladi. 19 versiyasida worker'lar soni avtomatik boshqariladi va `io_min_workers` (default 2) bilan `io_max_workers` (default 8) oralig'ida bo'ladi.
- **logical replication launcher** mantiqiy replikatsiya worker'larini boshqaradi (86-darsda).

Qo'shimcha jarayonlar sozlamaga qarab paydo bo'ladi: WAL arxivlash yoqilsa archiver, replika ulansa walsender (82-darsda), standby'da startup va walreceiver, parallel so'rovda parallel worker (60-darsda). Statistika uchun alohida jarayon yo'q: kumulyativ statistika shared memory'da yig'iladi, har jarayon uni vaqti-vaqti bilan umumiy joyga yozadi.

### Umumiy va lokal xotira

Xotirani ikkiga ajrating. Shared memory instance'ga umumiy, hamma jarayon uni ko'radi: eng katta qismi shared buffers (jadval va indeks sahifalarining keshi), shuningdek WAL buffer'lari va jarayonlar o'zaro kelishadigan ma'lumotlar. Hajmi server ishga tushganda belgilanadi: `shared_buffers` default 128MB, uning contexti `postmaster`, ya'ni faqat restart bilan o'zgaradi. Lokal xotira esa har backend'ning shaxsiy xotirasi. Eng muhimi `work_mem`: sort yoki hash jadvali uchun chegara (default 4MB), uni sessiya o'zi `SET` bilan o'zgartira oladi. Murakkab so'rovda bir nechta sort va hash operatsiyasi bo'lishi mumkin va har biri shu chegaragacha oladi. Demak umumiy sarf: ulanishlar soni, so'rovdagi operatsiyalar soni va `work_mem` ko'paytmasiga yaqinlashadi. Xotira sozlash 3-darsning mavzusi.

## Chuqurroq: jarayon turlari va qanday ko'rinadi

Har jarayonning turi manba kodida bitta ro'yxatda berilgan, `pg_stat_activity.backend_type` va `ps` sarlavhalari shundan olinadi. Hujjatdagi `backend_type` ro'yxati: `autovacuum launcher`, `autovacuum worker`, `logical replication launcher`, `logical replication worker`, `parallel worker`, `background writer`, `client backend`, `checkpointer`, `archiver`, `standalone backend`, `startup`, `walreceiver`, `walsender`, `walwriter`, `walsummarizer`. Manba kodida (`GetBackendTypeDesc`) bundan tashqari `io worker`, `dead-end client backend`, `slotsync worker`, `syslogger` kabi turlar ham bor. Hujjatdagi ro'yxatda `io worker` yo'q, shuning uchun uning `pg_stat_activity` da ko'rinishini bu yerda tasdiqlamayman. `ps` da esa u `io worker` nomi bilan chiqadi, chunki jarayon sarlavhasi shu tur nomidan yasaladi.

Aksariyat unix platformalarida PostgreSQL jarayon sarlavhasini o'zgartiradi, shuning uchun `ps` jarayonlarni ajratadi. Quyidagi blok real serverdagi odatiy rasmning ko'rgazmali nusxasi (laboratoriya natijasi emas): sarlavha shakllari manba kodi va hujjat bo'yicha, pid'lar, portlar va ulanish manzillari ixtiyoriy.

```text
$ ps -eo pid,args | grep '[p]ostgres'
 1201 /usr/lib/postgresql/19/bin/postgres -D /var/lib/postgresql/19/main
 1203 postgres: io worker 0
 1204 postgres: io worker 1
 1205 postgres: checkpointer
 1206 postgres: background writer
 1209 postgres: walwriter
 1210 postgres: autovacuum launcher
 1211 postgres: logical replication launcher
 2034 postgres: app orders 10.0.0.5(51234) idle
 2035 postgres: app orders 10.0.0.5(51236) SELECT
 2051 postgres: app orders 10.0.0.7(40718) idle in transaction
```

Birinchi qator postmaster. Fon jarayonlarining sarlavhasi shunchaki tur nomi, `io worker` ga tartib raqami qo'shiladi. Mijoz jarayonlarida sarlavha `foydalanuvchi baza manzil(port) faoliyat` shaklida: faoliyat `idle`, `SELECT`, `idle in transaction` kabi. Shu qatorlardan ulanishlarning umumiy rasmi ko'rinadi: nechta backend bor va nechtasi tranzaksiya ichida band. Xuddi shu ma'lumot SQL bilan ham olinadi:

```sql
select backend_type, state, count(*)
from pg_stat_activity
group by backend_type, state
order by count(*) desc;
```

Real serverda bu so'rov `client backend` qatorlari bilan birga `checkpointer`, `background writer`, `walwriter`, `autovacuum launcher` qatorlarini beradi. Natija jonli serverga bog'liq, shuning uchun uni bu yerda keltirmayman: o'z serveringizda bajarib ko'ring. Laboratoriyada esa bu so'rov nimani qaytarishini keyingi bo'limda ko'ramiz.

## Misol: laboratoriyada arxitekturani tekshiramiz

Avval laboratoriya qaysi server ekanini aniqlaymiz. `version()` uzun matn qaytaradi: u PGlite WebAssembly'da, 32 bitli muhitda kompilyatsiya qilinganini ham ko'rsatadi. Biz boshini va `current_setting` qiymatlarini olamiz.

```pg run
select split_part(version(), ' on ', 1) as server,
       current_setting('server_version') as server_version,
       current_setting('server_version_num') as version_num,
       current_setting('block_size') as block_size;
```

```text
 server                         | server_version | version_num | block_size
--------------------------------+----------------+-------------+------------
 PostgreSQL 19.0 (PGlite 0.6.3) | 19.0           | 190000      | 8192
(1 row)
```

`server_version_num` = 190000 PostgreSQL 19.0 ni bildiradi, `block_size` = 8192 sahifa hajmi (8 KB, 8-darsda). Endi jarayonlar: `pg_stat_activity` va jarayonlarga tegishli sozlamalar.

```pg run
select backend_type, state, usename is null as no_role from pg_stat_activity;

select name, setting, context
from pg_settings
where name in ('max_connections', 'max_worker_processes', 'io_method', 'io_min_workers', 'io_max_workers', 'autovacuum')
order by name;
```

```text
 backend_type       | state  | no_role
--------------------+--------+---------
 standalone backend | active | t
(1 row)

 name                 | setting | context
----------------------+---------+------------
 autovacuum           | on      | sighup
 io_max_workers       | 8       | sighup
 io_method            | sync    | postmaster
 io_min_workers       | 2       | sighup
 max_connections      | 100     | postmaster
 max_worker_processes | 0       | postmaster
(6 rows)
```

Real serverda bu yerda fon jarayonlari va har mijoz uchun bittadan, bir necha qator bo'lardi, laboratoriyada esa bitta: `standalone backend`, ya'ni PostgreSQL'ning `postgres --single` rejimi bilan bir xil: postmaster yo'q, ulanishni qabul qiluvchi ham yo'q, o'z so'rovingizni bajarayotgan jarayonning o'zi bor (u `active`, chunki `pg_stat_activity` so'rovining o'zini bajaryapti). Sozlamalar ham shuni tasdiqlaydi: `max_worker_processes` = 0 (parallel worker'lar va boshqa background worker'lar uchun joy yo'q), `io_method` = `sync` (I/O alohida jarayonlarsiz, shu jarayonning o'zida bajariladi; real serverda default `worker`). `autovacuum` = `on` ekani aldamchi: sozlama yoqilgan, lekin launcher jarayoni yo'q, shuning uchun laboratoriyada `VACUUM` va `ANALYZE` ni qo'lda chaqiramiz. `max_connections` = 100 ham ma'lumot uchun: ulanish yo'q, uyalar ishlatilmaydi. Shu sababli kursdagi jarayonlarga oid hamma narsa (autovacuum, checkpointer, walsender) laboratoriyada ishlamaydi, ular uchun real server natijasi emas, hujjat va kod bilan tushuntirish beriladi.

Fon jarayonlari ishlaydigan davrlar ham sozlamalar bilan boshqariladi. Laboratoriyada jarayon yo'q bo'lsa ham, sozlamalarning o'zi mavjud va ularning default'larini ko'rish mumkin:

```pg run
select name, setting, unit, context
from pg_settings
where name in ('bgwriter_delay', 'wal_writer_delay', 'checkpoint_timeout', 'autovacuum_naptime', 'autovacuum_max_workers')
order by name;
```

```text
 name                   | setting | unit | context
------------------------+---------+------+---------
 autovacuum_max_workers | 3       | NULL | sighup
 autovacuum_naptime     | 60      | s    | sighup
 bgwriter_delay         | 200     | ms   | sighup
 checkpoint_timeout     | 300     | s    | sighup
 wal_writer_delay       | 200     | ms   | sighup
(5 rows)
```

`unit` ustuni qiymat qanday birlikda ekanini aytadi (`s` - soniya, `ms` - millisekund). `context` = `sighup` bu sozlamani serverni to'xtatmasdan, `postgresql.conf` ni qayta o'qitib o'zgartirish mumkinligini bildiradi (7-darsda). Qiymatlar hujjatdagi default'lar bilan mos: `checkpoint_timeout` 300 s (5 daqiqa), `bgwriter_delay` va `wal_writer_delay` 200 ms, `autovacuum_naptime` 60 s.

Endi xotira: umumiy va lokal sozlamalar va `work_mem` ning faqat sessiyaga tegishli ekani.

```pg run
select name, setting, unit, context
from pg_settings
where name in ('shared_buffers', 'work_mem', 'maintenance_work_mem')
order by name;

select pg_size_pretty(pg_size_bytes(current_setting('shared_buffers'))) as shared_buffers_total;

set work_mem = '64MB';

select current_setting('work_mem') as work_mem_in_this_session;

reset work_mem;

select current_setting('work_mem') as work_mem_after_reset;
```

```text
 name                 | setting | unit | context
----------------------+---------+------+------------
 maintenance_work_mem | 65536   | kB   | user
 shared_buffers       | 16384   | 8kB  | postmaster
 work_mem             | 4096    | kB   | user
(3 rows)

 shared_buffers_total
----------------------
 128 MB
(1 row)

 work_mem_in_this_session
--------------------------
 64MB
(1 row)

 work_mem_after_reset
----------------------
 4MB
(1 row)
```

Ikki sozlama ikki xil tabiatli. `shared_buffers` `pg_settings.setting` da 16384 bo'lib ko'rinadi, birligi `8kB`: 16384 ta blok, ya'ni 128 MB (`pg_size_bytes` matnni baytga aylantiradi). Contexti `postmaster`: uni faqat server ishga tushishida o'qiydi, `SET` bilan o'zgartirib bo'lmaydi. `work_mem` va `maintenance_work_mem` contexti `user`: sessiya ularni o'zi o'zgartiradi, `SET` bergan qiymat faqat shu backend'da yashaydi va `RESET` default'ni qaytaradi. Real serverda `SET work_mem` boshqa ulanishlarga umuman ta'sir qilmaydi, chunki ular boshqa jarayon va o'z qiymatiga ega.

### Mashq: server haqida javob view'si

Quyidagi starter `answer` view'sini yaratadi, lekin ikki ustun noto'g'ri qiymat beradi: `shared_buffers_mb` da blok soni turibdi, `my_backend_type` esa qo'lda yozilgan. Vazifa: ikkalasini katalogdan oling. `max_connections` va `io_method` ustunlari allaqachon to'g'ri.

```pg run
create view answer as
select
  current_setting('max_connections')::int as max_connections,
  (select setting::int from pg_settings where name = 'shared_buffers') as shared_buffers_mb,
  'client backend'::text as my_backend_type,
  current_setting('io_method') as io_method;

select * from answer;
```

```pg test
select 'answer view bitta qator qaytaradi' as test,
       (select count(*) from answer) = 1 as ok;
select 'max_connections sozlamaga teng' as test,
       (select max_connections from answer) = current_setting('max_connections')::int as ok;
select 'shared_buffers_mb megabaytda' as test,
       (select shared_buffers_mb from answer) = pg_size_bytes(current_setting('shared_buffers')) / 1024 / 1024 as ok;
select 'my_backend_type o''z sessiyangiz turiga teng' as test,
       (select my_backend_type from answer) is not distinct from
       (select backend_type from pg_stat_activity where pid = pg_backend_pid()) as ok;
select 'io_method sozlamaga teng' as test,
       (select io_method from answer) = current_setting('io_method') as ok;
```

## Qachon qo'llamaslik kerak

Bu bo'limda arxitekturaga oid keng tarqalgan noto'g'ri qarorlar.

- `max_connections` ni oshirish ulanishlar tanqisligini hal qilmaydi. Har ulanish jarayon, uning xotirasi va kontekst almashinuvi narxi, yuzlab faol backend CPU uchun raqobatlashadi. Yechim odatda ilova tomonidagi pool'ni qisqartirish yoki PgBouncer kabi tashqi pooler (93-darsda). Limitni ko'tarishdan oldin `pg_stat_activity` da ulanishlarning nechtasi aslida `active` ekanini ko'ring: ko'pi `idle` bo'lsa, muammo ulanishlar sonida emas, ular qanday ishlatilishida.
- `work_mem` ni global oshirmang. Chegara har operatsiyaga va har backend'ga alohida, shuning uchun 100 ulanish va har so'rovda bir nechta sort bo'lganda katta `work_mem` xotirani osonlik bilan tugatadi. Odatda uni faqat kerakli sessiya yoki tranzaksiya uchun `SET` qilish xavfsizroq (3-darsda).
- Jarayon modeli "yomon" emas. Uning ustunligi: oddiylik va izolyatsiya (bitta backend'ning lokal xotirasi boshqasiga ko'rinmaydi). Narxi: ulanish qimmat. Thread modeliga o'tish kerak degan xulosaga shoshilmang: ko'p loyiha pool bilan yaxshi ishlaydi.
- Laboratoriya real serverning o'rnini bosmaydi. Unda jarayonlar soni, I/O usuli va vaqt real emas: `io_method` = `sync`, `max_worker_processes` = 0. PGlite'dagi `pg_stat_activity` dan "PostgreSQL'da bitta jarayon bor" deb xulosa chiqarmang. U serverning ichki mantig'ini (planner, MVCC, sahifa, WAL yozuvlari) aniq ko'rsatadi, jarayonlar xatti-harakatini emas.
- Fon jarayonlari sozlamasini "tez bo'lsin" deb bilmasdan o'zgartirmang. `bgwriter_delay` yoki `wal_writer_delay` ni kamaytirish I/O ni tezlashtirmaydi, uni boshqacha taqsimlaydi. Qaror qabul qilishdan oldin tegishli darsni (checkpoint 75, buffer manager 14) o'qing.

## Production'da

Kuzatiladigan narsalar:

- `select count(*) from pg_stat_activity where backend_type = 'client backend'` ni `max_connections` bilan solishtiring (chegaraga yetishini kutmasdan, unga yaqinlashishni oldindan kuzating). Ulanishlar soni o'sib borayotgan bo'lsa, `pg_stat_activity` da `state` bo'yicha guruhlang: `idle in transaction` ko'p bo'lsa, ilova tranzaksiyani ochiq qoldiryapti (28-darsda).
- Serverning log'ida `terminating any other active server processes` xabari backend halokatidan va undan keyingi qayta initsializatsiyadan darak beradi: bunday hodisani darhol tekshirish kerak.
- `ps` da jarayon sarlavhalari serverga ulanmasdan ham holatni ko'rsatadi: kutayotgan yoki tiqilib qolgan backend'ni topish uchun foydali. Hamma monitoring view'lari 91-darsda.
- Sozlamalar contexti: `postmaster` bo'lsa o'zgartirish uchun restart kerak (`max_connections`, `shared_buffers`, `io_method`), `sighup` bo'lsa reload yetadi (`bgwriter_delay`, `autovacuum_max_workers`), `user` bo'lsa sessiya o'zi o'zgartiradi (`work_mem`). Reja tuzishdan oldin `pg_settings.context` ni tekshiring.

## Xulosa

- PostgreSQL ko'p jarayonli: postmaster nazoratchi, har ulanishga alohida backend process fork qilinadi, so'rovlarni shu backend bajaradi.
- Fon jarayonlari mijozlarsiz ishlaydi: checkpointer, background writer, WAL writer, autovacuum launcher, 19 da io worker'lar va boshqalar. Ularni `pg_stat_activity.backend_type` va `ps` da ko'rish mumkin.
- Shared memory (jumladan `shared_buffers`) hamma jarayonga umumiy va server ishga tushganda belgilanadi; `work_mem` esa har backend'da lokal, shuning uchun ulanishlar soni umumiy xotira sarfiga ko'paytiriladi.
- Backend halok bo'lsa, umumiy xotira buzilgan bo'lishi mumkinligi uchun postmaster hamma jarayonni qayta ishga tushiradi: hamma ulanishlar uziladi.
- Laboratoriya real PostgreSQL 19, lekin bitta `standalone backend` jarayoni va bitta sessiya: fon jarayonlari va konkurentlikni jadval va hujjat bilan o'rganamiz.
- Keyingi dars: so'rov backend ichida qanday bosqichlardan o'tadi (parse, analyze, rewrite, plan, execute).
