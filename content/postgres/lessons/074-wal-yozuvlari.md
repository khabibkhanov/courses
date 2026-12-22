---
n: 74
slug: wal-yozuvlari
title: "WAL yozuvlari ichida: pg_walinspect va full page writes"
summary: "WAL yozuvini pg_walinspect bilan ochish: resource manager, record_type, block_ref, record_length va fpi_length ustunlari, pg_get_wal_records_info, pg_get_wal_block_info va pg_get_wal_stats. Torn page muammosi va full page write (FPI): checkpoint'dan keyin sahifaning birinchi o'zgarishi butun sahifani WAL'ga yozadi, shuning uchun checkpoint'dan keyin WAL hajmi sakraydi. Hole, wal_compression (19 da 'on' eng yaxshi usulni tanlaydi), FPI_FOR_HINT va data checksums, full_page_writes ni qachon o'chirib bo'lmaydi. Laboratoriyada FPI ni checkpoint'dan oldin va keyin ko'rsatamiz."
duration: 55
sources:
  - id: pg-walinspect
    note: "pg_walinspect hujjati: pg_get_wal_record_info, pg_get_wal_records_info, pg_get_wal_block_info (show_data parametri) va pg_get_wal_stats (per_record) funksiyalari, ustunlar tavsifi, end_lsn sifatida FFFFFFFF/FFFFFFFF berish mumkinligi, funksiyalar default'da superuser va pg_read_server_files roli uchun"
  - id: pg-wal-internals
    note: "WAL Internals va Reliability: sektor 512 bayt, PostgreSQL odatda 8192 bayt yozadi, yarim yozilgan sahifa xavfi; sahifaning checkpoint'dan keyingi birinchi o'zgarishida butun sahifa WAL'ga yoziladi; WAL yozuvi CRC-32C bilan himoyalangan; full page image doim checksum bilan himoyalangan"
  - id: rogov
    note: "Kitobdagi WAL va full page image qismi (PostgreSQL 14 bo'yicha) umumiy g'oya uchun; har bir fakt 19 hujjati, transam README, config.sgml va laboratoriya natijasi bilan qayta tekshirilgan"
quiz:
  - q: "Nega full page image faqat sahifaning checkpoint'dan keyingi BIRINCHI o'zgarishida yoziladi, har o'zgarishda emas?"
    options:
      - "Chunki sahifani ikki checkpoint orasida bir martadan ortiq o'zgartirib bo'lmaydi"
      - "Chunki keyingi o'zgarishlar WAL'ga yozilmaydi, ular faqat shared buffers'da turadi"
      - "Chunki recovery checkpoint'dan boshlab shu nusxa ustiga keyingi yozuvlarni qo'llaydi"
      - "Chunki full_page_writes birinchi UPDATE'ga ta'sir qiladi, qolgan buyruqlarga emas"
    answer: 2
    explain: "REDO oxirgi checkpoint'ning redo pozitsiyasidan boshlanadi. Sahifa shu pozitsiyadan keyin o'zgargan bo'lsa, logda uning birinchi yozuvi to'liq nusxa, keyingilari delta. Recovery nusxani tiklab, ustiga deltalarni qo'llaydi, shuning uchun diskdagi yarim yozilgan sahifa ahamiyatsiz. Keyingi o'zgarishlar WAL'ga baribir yoziladi (delta ko'rinishida), sahifani ko'p marta o'zgartirish mumkin."
  - q: "pg_get_wal_records_info natijasida HOT_UPDATE yozuvi: record_length = 6413, fpi_length = 6348. Shu sahifadagi keyingi HOT_UPDATE yozuvi record_length = 75. Bu nimani bildiradi?"
    options:
      - "Birinchisi sahifa nusxasini (FPI) olib yurgan, ikkinchisi faqat delta"
      - "Ikkinchi UPDATE to'liq yozilmagan: 75 bayt uzilib qolgan yozuv belgisidir"
      - "Birinchi UPDATE ikkinchisiga qaraganda taxminan 85 baravar ko'p qatorni o'zgartirgan"
      - "6348 bayt UPDATE'ning main data qismi, ya'ni yangi qatorning o'z uzunligi"
    answer: 0
    explain: "fpi_length record_length ning ichida: 6413 - 6348 = 65 bayt yozuvning o'ziga (sarlavha, delta), qolgani sahifa nusxasi. Ikkinchi yozuv 75 bayt, chunki shu sahifaning nusxasi checkpoint'dan keyin allaqachon logda bor. Ikkala UPDATE bir qatorni o'zgartirgan, farq faqat FPI'da."
  - q: "Production'da WAL hajmi har checkpoint'dan keyin keskin oshib, so'ng pasayadi. Qaysi o'zgarish bu 'arra'ni eng ko'p yumshatadi, ma'lumot xavfsizligini buzmasdan?"
    options:
      - "full_page_writes = off qilish: sahifa nusxalari yozilmaydi, xavfsizlik saqlanadi"
      - "fsync = off qilish: WAL diskka majburlanmaydi va hajmi ham kamayadi"
      - "wal_buffers ni 1 GB qilish: buffer kattalashsa, FPI soni ham kamayadi"
      - "Checkpoint'larni siyraklashtirish va/yoki wal_compression'ni yoqib qo'yish"
    answer: 3
    explain: "Har checkpoint'dan keyin barcha sahifa 'toza' hisoblanadi va qayta o'zgarganda yana FPI yoziladi. Checkpoint'lar kamroq bo'lsa, FPI kamroq. wal_compression FPI'ni siqadi (CPU narxida). full_page_writes = off va fsync = off ikkalasi ham hajmni va vaqtni kamaytiradi, lekin xavfsizlikni buzadi (OS crash'da tiklab bo'lmaydigan buzilish xavfi). wal_buffers FPI soniga ta'sir qilmaydi."
  - q: "Laboratoriyada bo'sh jadvalda checkpoint'dan keyin katalog sahifalari uchun XLOG/FPI_FOR_HINT yozuvlari paydo bo'ldi, hech kim UPDATE qilmagan. Bu nima?"
    options:
      - "Server buzilgan katalog sahifalarini topib, to'liq nusxadan tuzatmoqda"
      - "Checksum yoqilganda hint bit o'zgarishi ham WAL'ga FPI bo'lib yoziladi"
      - "WAL writer oldin flush qilinmagan yozuvlarni ikkinchi marta yozmoqda"
      - "Bu standby uchun yozuv: u faqat replikatsiya sozlanganda paydo bo'ladi"
    answer: 1
    explain: "Hint bit o'zgarishi odatda WAL talab qilmaydi, lekin checksum yoqilgan bo'lsa sahifani yarim yozilgan holatda qoldirish checksum xatosiga olib keladi, shuning uchun hujjatga ko'ra bunday o'zgarish doim WAL'ga yoziladi (wal_log_hints sozlamasi shunda e'tiborga olinmaydi). Natija: oddiy SELECT ham checkpoint'dan keyin WAL yozishi mumkin."
  - q: "wal_compression = on va PostgreSQL 19 haqida qaysi gap to'g'ri?"
    options:
      - "U butun WAL'ni, hamma yozuvlarni siqadi va WAL hajmini doim ikki baravar kamaytiradi"
      - "U data fayllardagi sahifalarni siqadi, WAL yozuvlari esa siqilmay qoladi"
      - "U FPI'larni siqadi; 19 da 'on' qiymati mavjud eng yaxshi usulni tanlaydi"
      - "U WAL'ni standby'ga yuborishda siqadi, primary diskidagi hajm o'zgarmaydi"
    answer: 2
    explain: "Hujjat: parametr full page image'larni siqadi, qayta tiklashda ochiladi, xavfni oshirmaydi, lekin yozishda va replayda CPU sarflaydi. Release notes: 19 da 'on' eng yaxshi usulni tanlaydi (avval har doim pglz edi). Oddiy yozuvlar (delta) siqilmaydi; data fayllar ham o'zgarmaydi."
  - q: "pg_get_wal_records_info('0/1000028', 'FFFFFFFF/FFFFFFFF') chaqirilsa nima ma'noda?"
    options:
      - "Start LSN'dan joriy WAL oxirigacha bo'lgan hamma yozuvlarni qaytaradi"
      - "Xato beradi: end_lsn serverning joriy LSN'idan katta bo'lishi mumkin emas"
      - "Start LSN'dagi bitta yozuvni qaytaradi: maksimal qiymat 'chegarasiz' emas"
      - "Kelajakdagi yozuvlarni kutib turadi va ular paydo bo'lishi bilan qaytaradi"
    answer: 0
    explain: "Hujjatga ko'ra funksiyalar kelajakdagi end_lsn ni xatosiz qabul qiladi, FFFFFFFF/FFFFFFFF esa maksimal pg_lsn va joriy LSN bilan bir xil. Ammo start_lsn mavjud bo'lmagan yoki joriy LSN'dan keyingi pozitsiya bo'lsa, funksiya xato beradi (laboratoriyada 'WAL start LSN must be less than current LSN')."
task:
  title: "Full page image'larni hisoblash"
  prompt: |
    Boshlang'ich kod `events` jadvalini (fillfactor 50, 200 qator, indekssiz) yaratadi, checkpoint qiladi va barcha qatorni `UPDATE` qiladi. `marks` jadvalida WAL oralig'ining boshi (`start`) va oxiri (`end`) LSN'lari saqlangan. `answer` view'si shu oraliqdagi WAL yozuvlarini `pg_get_wal_records_info` bilan sanashi kerak, lekin hozir noto'g'ri sanaydi. To'g'rilang: view bitta qator qaytarsin, ustunlari:

    - `heap_records` (bigint): oraliqdagi `Heap` resource manager'ining `UPDATE` turidagi (`record_type` `UPDATE` bilan tugaydigan) yozuvlari soni;
    - `fpi_records` (bigint): shulardan `fpi_length > 0` bo'lganlari, ya'ni full page image olib yurganlar;
    - `fpi_bytes` (numeric yoki bigint): shu yozuvlardagi `fpi_length` yig'indisi.

    Tekshiruv natijani shu oraliqdan o'zi qayta hisoblaydi va `fpi_records` jadvaldagi sahifalar soniga tengligini ham tekshiradi.
  lang: sql
  starter: |
    create extension pg_walinspect;
    create table events (id int, payload text not null) with (fillfactor = 50);
    insert into events select g, repeat('e', 100) from generate_series(1, 200) g;
    select count(*) from events;
    create table marks (step text, lsn pg_lsn);
    checkpoint;
    insert into marks select 'start', pg_current_wal_insert_lsn();
    update events set payload = payload || '!';
    insert into marks select 'end', pg_current_wal_insert_lsn();

    create view answer as
    select count(*) as heap_records,
           count(*) as fpi_records,
           sum(record_length) as fpi_bytes
    from pg_get_wal_records_info(
           (select lsn from marks where step = 'start'),
           (select lsn from marks where step = 'end'))
    where resource_manager = 'Heap';

    select * from answer;
  solution: |
    create extension pg_walinspect;
    create table events (id int, payload text not null) with (fillfactor = 50);
    insert into events select g, repeat('e', 100) from generate_series(1, 200) g;
    select count(*) from events;
    create table marks (step text, lsn pg_lsn);
    checkpoint;
    insert into marks select 'start', pg_current_wal_insert_lsn();
    update events set payload = payload || '!';
    insert into marks select 'end', pg_current_wal_insert_lsn();

    create view answer as
    select count(*) as heap_records,
           count(*) filter (where fpi_length > 0) as fpi_records,
           sum(fpi_length) as fpi_bytes
    from pg_get_wal_records_info(
           (select lsn from marks where step = 'start'),
           (select lsn from marks where step = 'end'))
    where resource_manager = 'Heap' and record_type like '%UPDATE';

    select * from answer;
  solutionNotes: |
    - Oraliqda `marks` jadvaliga yozilgan `Heap INSERT+INIT` yozuvi ham bor: `record_type like '%UPDATE'` filtri uni olib tashlaydi. Starter uni ham sanaydi (201 emas, 200 bo'lishi kerak).
    - `fpi_records` uchun `count(*) filter (where fpi_length > 0)`: faqat full page image olib yurgan yozuvlar. Har sahifa checkpoint'dan keyin bir marta FPI oladi, shuning uchun natija jadvaldagi sahifalar soniga teng (7).
    - `fpi_bytes` - `sum(fpi_length)`, `record_length` emas: `record_length` yozuvning to'liq uzunligi (sarlavha va delta bilan).
    - Fillfactor 50 UPDATE'larni HOT qiladi va yangi sahifa ochmaydi, shuning uchun FPI soni = sahifalar soni. Fillfactor 100 bo'lsa yangi versiyalar boshqa sahifalarga tushar va hisob o'zgarar edi (13-darsda).
    - `select count(*) from events` checkpoint'dan oldin hint bit'larni o'rnatadi: aks holda checksum yoqilgan klasterda UPDATE oldidan alohida `XLOG/FPI_FOR_HINT` yozuvlari paydo bo'lardi.
  checklist:
    - "answer view'i bitta qator qaytaradi"
    - "heap_records faqat Heap UPDATE yozuvlarini sanaydi (200)"
    - "fpi_records faqat fpi_length > 0 bo'lgan yozuvlarni sanaydi"
    - "fpi_records jadvaldagi sahifalar soniga teng"
    - "fpi_bytes fpi_length yig'indisi, record_length emas"
---

## Muammo

Monitoring grafigida WAL hajmi (`pg_stat_wal.wal_bytes` o'sish tezligi) arra tishiga o'xshaydi: har besh daqiqada, checkpoint'dan darhol keyin keskin ko'tariladi va asta-sekin pasayadi. Trafik bir tekis. Ilovada hech narsa o'zgarmagan. Bitta qatorli `UPDATE` 80 bayt o'zgartiradi, lekin WAL'ga ba'zan 8 KB ga yaqin yoziladi. Replika kechikishi ham shu davrda oshadi, chunki WAL replikaga ham yetkaziladi.

Yana bir savol: crash'dan keyin yarim yozilgan sahifa nega muammo tug'dirmaydi? Disk sektori odatda 512 bayt, PostgreSQL esa 8192 bayt sahifa yozadi: bu 16 sektor. Quvvat 7-sektordan keyin uzilsa, diskdagi sahifa yarmi yangi, yarmi eski ma'lumotdan iborat bo'lib qoladi. 73-darsda ko'rgan "kichik delta qo'llash" bunday sahifani tiklay olmaydi.

Ikkala savolning javobi bir mexanizmda: full page write. Uni ko'rish uchun WAL yozuvini ochib o'qiy bilish kerak. Bu dars `pg_walinspect` bilan yozuvlar tuzilishini, so'ng full page image'ni (FPI) va uning narxini ko'rsatadi.

## Asosiy g'oya

### WAL yozuvini o'qish: pg_walinspect

`pg_walinspect` - WAL mazmunini SQL orqali ko'rsatadigan extension. Hujjatga ko'ra uning funksiyalari default'da superuser va `pg_read_server_files` roli a'zolari uchun, boshqalarga `GRANT` bilan beriladi. Asosiy funksiyalar:

- `pg_get_wal_records_info(start_lsn, end_lsn)`: oraliqdagi har yozuv uchun bitta qator;
- `pg_get_wal_block_info(start_lsn, end_lsn, show_data)`: har yozuvdagi har sahifa havolasi uchun bitta qator (qaysi fayl, qaysi blok); `show_data = false` bo'lsa sahifa ma'lumoti olinmaydi va tezroq ishlaydi;
- `pg_get_wal_stats(start_lsn, end_lsn, per_record)`: resource manager bo'yicha (yoki `per_record = true` bilan yozuv turi bo'yicha) hisob-kitob;
- `pg_get_wal_record_info(lsn)`: bitta yozuv.

`end_lsn` joriy LSN'dan katta bo'lsa xato bermaydi, `FFFFFFFF/FFFFFFFF` (maksimal `pg_lsn`) "oxirigacha" ma'nosini beradi. Boshlang'ich LSN esa mavjud yozuv ichida yoki undan oldin bo'lishi va joriy LSN'dan kichik bo'lishi shart, aks holda xato chiqadi.

Natija ustunlari 73-darsda ko'rgan yozuv tuzilishini aks ettiradi: `resource_manager` (Heap, Btree, Transaction va boshqalar), `record_type` (INSERT, HOT_UPDATE, COMMIT...), `xid`, `record_length` (butun yozuv), `main_data_length`, `fpi_length` (yozuv ichidagi sahifa nusxalari hajmi), `description` (rmgr o'zi beradigan matn) va `block_ref` (qaysi `tablespace/database/relfilenode`, qaysi fork, qaysi blok). Bir mutatsiya odatda bir necha yozuv: jadvalga yozuv, indeksga yozuv, commit yozuvi.

### Torn page va full page image

PostgreSQL yozuvlari fizik-mantiqiy: ular "falon sahifadagi falon joyga shu baytlarni qo'y" deganni anglatadi, ya'ni sahifaning oldingi holati to'g'ri deb faraz qiladi. Yarim yozilgan (torn) sahifada bu faraz buzilgan. Yechim: WAL'ga butun sahifa nusxasini yozish va REDO paytida yozuvni qo'llash o'rniga nusxani tiklash. Nusxa WAL'da, CRC bilan tekshiriladi, shuning uchun diskdagi buzilgan sahifadan ishonchliroq.

Sahifaning har o'zgarishida nusxa yozish isrof bo'lardi. Qoida: sahifa checkpoint'dan keyin birinchi marta o'zgarganda butun sahifa (`full_page_writes = on` bo'lsa) WAL yozuviga qo'shiladi, keyingi o'zgarishlar oddiy delta. Sabab: recovery oxirgi checkpoint'ning redo pozitsiyasidan boshlanadi, undan oldingi o'zgarishlar diskda deb hisoblanadi. Demak redo davomida uchragan har sahifa uchun logda birinchi yozuv to'liq nusxa bo'lishi yetarli: undan keyingi deltalar nusxa ustiga qo'llanadi.

```mermaid
flowchart LR
    C1["checkpoint 1"] --> U1["1-UPDATE: sahifa nusxasi + delta (FPI)"]
    U1 --> U2["2-UPDATE: faqat delta"]
    U2 --> U3["3-UPDATE: faqat delta"]
    U3 --> C2["checkpoint 2"]
    C2 --> U4["4-UPDATE: yana sahifa nusxasi + delta (FPI)"]
```

Manba kodi README'siga ko'ra yana ikki holatda nusxa yoziladi: online backup davomida (`full_page_writes` o'chiq bo'lsa ham) va sahifani qayta ishlovchi operatsiyalar uchun majburiy nusxa bayrog'i bor. Standart sahifa tuzilishida `pd_lower` bilan `pd_upper` oralig'idagi bo'sh joy (hole) nusxaga kiritilmaydi, shuning uchun to'liq bo'lmagan sahifaning FPI'si 8192 baytdan kichik.

## Chuqurroq: FPI narxi va uni boshqarish

### Nega checkpoint'dan keyin sakrash bo'ladi

Checkpoint hamma sahifani "toza" qiladi: keyingi o'zgarish yana FPI talab qiladi. Ko'p sahifaga tarqalgan yozuv yuki (masalan, tasodifiy `UPDATE` bilan millionlab qator) har checkpoint'dan keyin avval har tegilgan sahifa uchun butun nusxa yozadi; sahifalar bir marta "ochilgach" keyingi o'zgarishlar arzonlashadi, shuning uchun WAL hajmi checkpoint'dan keyin sakrab, so'ng pasayadi. Hujjat shu sababli checkpoint'larni juda tez-tez qilmaslikni tavsiya qiladi: `checkpoint_timeout` va `max_wal_size` kichik bo'lsa, tiklash tezroq, lekin FPI hajmi oshib "kichik interval" foydasini qisman yo'qotadi (75-darsda). Qoida asosan tasodifiy sahifalarga yozishda sezilarli: ketma-ket yozuvda (jadval oxiriga INSERT) bitta sahifa ko'p qatorga xizmat qiladi va FPI narxi taqsimlanadi.

### Hint bit va data checksums

Odatda hint bit o'zgarishi WAL'ga yozilmaydi (u yo'qolsa ham qayta o'rnatiladi). Lekin data checksums yoqilgan klasterda sahifa checksum'i sahifa to'liq yozilganini tekshiradi, hint bit tufayli o'zgargan sahifa yarim yozilsa checksum xatosi paydo bo'ladi. Shuning uchun hujjatga ko'ra checksum yoqilganda hint bit o'zgarishlari doim WAL'ga yoziladi. Bu `XLOG` resource manager'ining `FPI_FOR_HINT` yozuvi: sahifaning to'liq nusxasi, o'zgargan hint bit uchun. Natija: oddiy `SELECT` ham checkpoint'dan keyin birinchi marta sahifani "tegib" WAL yozishi mumkin. Checksum o'chiq klasterda shu xatti-harakatni `wal_log_hints = on` bilan yoqish mumkin (default off); hujjat uni checksum yoqilsa qancha qo'shimcha WAL bo'lishini sinash uchun ishlatishni ham aytadi. Checksum o'zi 81-darsda. Data checksums default'da yoqilgan: laboratoriyada ham `show data_checksums` `on`.

### full_page_writes va wal_compression

`full_page_writes` default'da `on`, uni faqat fayl tizimi o'zi torn page'dan himoya qilsa (hujjat ZFS'ni misol qiladi) o'chirish mumkin. Hujjat o'chirishning xavfini `fsync` o'chirish xavfiga o'xshatadi, lekin kichikroq: yo qaytarib bo'lmas, yo jim (silent) buzilishga olib kelishi mumkin. `wal_compression` esa xavfsiz yo'l: u FPI'larni siqadi, recovery paytida ochadi. Qiymatlari `off` (default), `on`, `pglz`, `lz4`, `zstd` (oxirgi ikkitasi serverni mos kutubxona bilan kompilyatsiya qilgan bo'lsa). PostgreSQL 19 release notes'iga ko'ra `on` endi mavjud usullardan eng yaxshisini tanlaydi (zstd, lz4, pglz tartibida), avval u har doim `pglz` edi. Narxi: yozishda va replay'da CPU. Ma'lumot siqilish nisbati sahifa mazmuniga bog'liq: takrorlanuvchi matn yaxshi siqiladi, tasodifiy bayt yomon.

Statistika: `pg_stat_wal` da `wal_records`, `wal_fpi`, `wal_bytes` va 19 da `wal_fpi_bytes` (FPI hajmi, release notes'da qo'shilgani ko'rsatilgan). `EXPLAIN (WAL)` va VACUUM log'lari ham `wal_fpi_bytes` ni ko'rsatadi, shuning uchun muayyan so'rov yoki vacuum qancha FPI yozganini ko'rish mumkin.

## Misol: yozuvlarni ochamiz

Birinchi blok: bitta qatorning INSERT, UPDATE va DELETE yozuvlari. Checkpoint qilib, oraliq boshini temp jadvalda saqlaymiz (uning satri WAL yozmaydi, faqat commit yozuvi qoladi: u `tx 1`). `COMMIT` yozuvining `description` ustunida vaqt bor, shuning uchun uni NULL qilamiz.

```pg run
create extension pg_walinspect;
create table orders (id int primary key, status text not null, total numeric(10,2));
checkpoint;
create temp table marks (lsn pg_lsn);
insert into marks select pg_current_wal_insert_lsn();
insert into orders values (1, 'new', 10);
update orders set status = 'paid' where id = 1;
delete from orders where id = 1;

select tx, resource_manager, record_type, record_length, description
from (
  select dense_rank() over (order by r.xid::text::bigint) as tx, r.start_lsn,
         r.resource_manager, r.record_type, r.record_length,
         case when r.resource_manager = 'Transaction' then null else r.description end as description
  from pg_get_wal_records_info((select lsn from marks), 'FFFFFFFF/FFFFFFFF') r
  where r.resource_manager in ('Heap', 'Btree', 'Transaction') and r.xid <> 0
) t
order by start_lsn;
```

```text
 tx | resource_manager | record_type | record_length | description
----+------------------+-------------+---------------+-----------------------------------------------------------------------------------
 1  | Transaction      | COMMIT      | 34            | NULL
 2  | Heap             | INSERT+INIT | 68            | off: 1, flags: 0x00
 2  | Btree            | NEWROOT     | 90            | level: 0
 2  | Btree            | INSERT_LEAF | 64            | off: 1
 2  | Transaction      | COMMIT      | 34            | NULL
 3  | Heap             | HOT_UPDATE  | 75            | old_xmax: 667, old_off: 1, old_infobits: [], flags: 0x60, new_xmax: 0, new_off: 2
 3  | Transaction      | COMMIT      | 34            | NULL
 4  | Heap             | DELETE      | 54            | xmax: 668, off: 2, infobits: [KEYS_UPDATED], flags: 0x00
 4  | Transaction      | COMMIT      | 34            | NULL
(9 rows)
```

`tx 1` marks jadvalining commit'i. Birinchi `INSERT` bitta tranzaksiyada uchta yozuv beradi: `Heap INSERT+INIT` (jadvalning birinchi sahifasi yaratildi, shuning uchun FPI yo'q: sahifa noldan quriladi), `Btree NEWROOT` (primary key indeksi ildizi) va `Btree INSERT_LEAF`, so'ng `COMMIT`. `UPDATE` bitta `Heap HOT_UPDATE` yozuvi: primary key o'zgarmagani uchun indeksga yozuv kerak emas (HOT, 13-darsda); `description` da eski va yangi versiyaning `off` (line pointer raqami) va `xmax` ko'rinadi. `DELETE` yana bitta yozuv, tuple'ni o'chirmaydi, faqat `xmax` ni belgilaydi. Bu 9-darsda ko'rgan MVCC amaliyoti, WAL tilida.

Endi 100 qator INSERT'ning resource manager bo'yicha hisobi. `pg_get_wal_stats` ustuni `"resource_manager/record_type"` deb nomlanadi.

```pg run
create extension pg_walinspect;
create table orders (id int primary key, status text not null, total numeric(10,2));
checkpoint;
create temp table marks (lsn pg_lsn);
insert into marks select pg_current_wal_insert_lsn();
insert into orders select g, 'new', g from generate_series(1, 100) g;
select "resource_manager/record_type" as rec, count, record_size, fpi_size, combined_size
from pg_get_wal_stats((select lsn from marks), 'FFFFFFFF/FFFFFFFF', true)
where count > 0
order by combined_size desc;
```

```text
 rec                | count | record_size | fpi_size | combined_size
--------------------+-------+-------------+----------+---------------
 XLOG/FPI_FOR_HINT  | 2     | 98          | 16284    | 16382
 Heap/INSERT        | 99    | 6732        | 0        | 6732
 Btree/INSERT_LEAF  | 100   | 6400        | 0        | 6400
 Btree/NEWROOT      | 1     | 90          | 0        | 90
 Transaction/COMMIT | 2     | 68          | 0        | 68
 Heap/INSERT+INIT   | 1     | 68          | 0        | 68
(6 rows)
```

Har qator uchun alohida `Heap INSERT` va `Btree INSERT_LEAF` yozuvi: 100 qator uchun 99 + 1 va 100 ta. Eng katta qatorda `XLOG/FPI_FOR_HINT`: faqat ikkita yozuv, lekin `fpi_size` 16284 bayt, ya'ni boshqa hamma yozuv yig'indisidan ko'p. Bular katalog sahifalari (`pg_attribute` va `pg_index`): INSERT oldidan katalogni o'qiganda checkpoint'dan keyin ularda hint bit o'rnatildi va checksum yoqilgani uchun butun sahifa WAL'ga tushdi. Foydalanuvchi ma'lumotlari uchun FPI esa yo'q, chunki jadval sahifalari yangi ochilgan (`INIT`).

Endi asosiy tajriba: mavjud sahifaning checkpoint'dan oldingi va keyingi o'zgarishlari. Avval `select count(*)` bilan hint bit'larni o'rnatib qo'yamiz, shunda `FPI_FOR_HINT` bilan aralashmaydi. Uchinchi `UPDATE` oldidan yana `checkpoint` qilamiz va `wal_compression` ni yoqamiz.

```pg run
create extension pg_walinspect;
create table orders (id int primary key, status text not null, note text);
insert into orders select g, 'new', repeat('x', 80) from generate_series(1, 50) g;
select count(*) from orders;
create temp table marks (lsn pg_lsn);
checkpoint;
insert into marks select pg_current_wal_insert_lsn();
update orders set status = 'paid' where id = 1;
update orders set status = 'paid' where id = 2;
checkpoint;
set wal_compression = pglz;
update orders set status = 'paid' where id = 3;
reset wal_compression;

select row_number() over (order by start_lsn) as n, record_type, record_length, fpi_length,
       substring(block_ref from '\(FPW\).*') as image_info
from pg_get_wal_records_info((select lsn from marks), 'FFFFFFFF/FFFFFFFF')
where resource_manager = 'Heap' and record_type like '%UPDATE'
order by start_lsn;

select pg_filenode_relation(reltablespace, relfilenode) as rel, count(*) as block_refs, sum(block_fpi_length) as fpi_bytes
from pg_get_wal_block_info((select lsn from marks), 'FFFFFFFF/FFFFFFFF', false)
group by 1 order by 1::text;
```

```text
 count
-------
 50
(1 row)

 n | record_type | record_length | fpi_length | image_info
---+-------------+---------------+------------+-------------------------------------------------------------------------------
 1 | HOT_UPDATE  | 6413          | 6348       | (FPW); hole: offset: 228, length: 1844
 2 | HOT_UPDATE  | 75            | 0          | NULL
 3 | HOT_UPDATE  | 800           | 733        | (FPW); hole: offset: 236, length: 1596, compression saved: 5863, method: pglz
(3 rows)

 rel    | block_refs | fpi_bytes
--------+------------+-----------
 orders | 3          | 7081
(1 row)
```

Birinchi `UPDATE` 6413 baytlik yozuv, uning 6348 bayti sahifa nusxasi (`fpi_length`). `image_info` da `(FPW)` belgisi (full page write) va hole: sahifaning 228-baytidan boshlab 1844 bayt bo'sh joy nusxaga kirmagan, shuning uchun 8192 - 1844 = 6348. Shu sahifaga tegadigan ikkinchi `UPDATE` atigi 75 bayt: nusxa checkpoint'dan keyin allaqachon logda. Checkpoint'dan keyingi uchinchi `UPDATE` yana nusxa olib yuradi: hole 1596 bayt, qolgan 6596 bayt `pglz` bilan 733 baytga siqilgan (`compression saved: 5863`, 6596 - 5863 = 733). Sahifa takrorlanuvchi `xxxx...` matndan iborat, shuning uchun siqilish juda yaxshi; real ma'lumotda nisbat kamroq bo'ladi.

Ikkinchi so'rov `pg_get_wal_block_info` bilan sahifa havolalarini jadvalga bog'laydi: `pg_filenode_relation` `reltablespace` va `relfilenode` dan `orders` jadvalini topdi. Uch `UPDATE`ning uchalasi ham `orders` jadvalining bitta sahifasiga tegdi (uch block reference), 7081 bayt FPI (6348 + 733). `show_data = false` bilan sahifa baytlarini olmadik.

Va nihoyat xato holat. Boshlang'ich LSN joriy LSN'dan kichik bo'lishi shart. Uni `DO` blok ichida ushlab, xabarni ko'ramiz.

```pg run
create extension pg_walinspect;
do $$
begin
  perform * from pg_get_wal_records_info(pg_current_wal_insert_lsn(), pg_current_wal_insert_lsn());
exception when others then
  raise notice 'xato: %', sqlerrm;
end $$;
```

```text
NOTICE: xato: WAL start LSN must be less than current LSN
```

Funksiya boshlang'ich LSN'ni flush qilingan WAL oxiri bilan solishtiradi: hali diskka yozilmagan yoki hali mavjud bo'lmagan joydan o'qib bo'lmaydi. Shuning uchun mark olgandan keyin oraliqda kamida bitta yozuv bo'lishi va u flush qilinishi (commit) kerak; tranzaksiya ichida yozilgan, hali flush qilinmagan yozuvlar `pg_walinspect` ga ko'rinmaydi.

### Mashq: full page image'larni hisoblash

Starter `events` jadvalidagi barcha qatorni `UPDATE` qiladi va oraliq LSN'larini `marks` da saqlaydi. `answer` view'si noto'g'ri sanaydi: Heap'ning hamma yozuvini (shu jumladan `marks` ga yozilgan INSERT'ni) oladi, `fpi_records` ni oddiy sanash bilan, `fpi_bytes` ni esa `record_length` yig'indisi bilan hisoblaydi. To'g'rilang.

```pg run
create extension pg_walinspect;
create table events (id int, payload text not null) with (fillfactor = 50);
insert into events select g, repeat('e', 100) from generate_series(1, 200) g;
select count(*) from events;
create table marks (step text, lsn pg_lsn);
checkpoint;
insert into marks select 'start', pg_current_wal_insert_lsn();
update events set payload = payload || '!';
insert into marks select 'end', pg_current_wal_insert_lsn();

create view answer as
select count(*) as heap_records,
       count(*) as fpi_records,
       sum(record_length) as fpi_bytes
from pg_get_wal_records_info(
       (select lsn from marks where step = 'start'),
       (select lsn from marks where step = 'end'))
where resource_manager = 'Heap';

select * from answer;
```

```pg test
select 'answer view bitta qator qaytaradi' as test,
       (select count(*) from answer) = 1 as ok;
select 'heap_records faqat Heap UPDATE yozuvlari (200)' as test,
       (select heap_records from answer) = 200 as ok;
select 'fpi_records fpi_length > 0 bo''lganlar soni' as test,
       (select fpi_records from answer) =
       (select count(*) from pg_get_wal_records_info(
          (select lsn from marks where step = 'start'),
          (select lsn from marks where step = 'end'))
        where resource_manager = 'Heap' and record_type like '%UPDATE' and fpi_length > 0) as ok;
select 'fpi_records jadvaldagi sahifalar soniga teng' as test,
       (select fpi_records from answer) = pg_relation_size('events') / 8192 as ok;
select 'fpi_bytes fpi_length yig''indisi' as test,
       (select fpi_bytes from answer) =
       (select sum(fpi_length) from pg_get_wal_records_info(
          (select lsn from marks where step = 'start'),
          (select lsn from marks where step = 'end'))
        where resource_manager = 'Heap' and record_type like '%UPDATE') as ok;
```

## Qachon qo'llamaslik kerak

- `full_page_writes = off` ni "WAL hajmini kamaytirish uchun" qo'ymang. U faqat fayl tizimi yoki apparat torn page'ni haqiqatan oldini oladigan bo'lsa (hujjat ZFS misolini keltiradi) ma'noli. Batareyali kontroller keshi (BBU) o'zi himoya qilmaydi, agar u 8 KB sahifani butun holda yozishni kafolatlamasa. Oqibati hatto jim (silent) buzilish bo'lishi mumkin: server xato bermaydi, ma'lumot esa noto'g'ri.
- `wal_compression` ni ko'r-ko'rona yoqmang. CPU band server (yuqori commit tezligi, juda ko'p parallel sessiya) uchun qo'shimcha yuk. Avval `pg_stat_wal.wal_fpi_bytes` ning umumiy `wal_bytes` ga nisbatini ko'ring: FPI ulushi kichik bo'lsa foyda ham kichik. `zstd` yoki `lz4` ni faqat serveringiz shu kutubxonalar bilan kompilyatsiya qilinganiga ishonch hosil qilib tanlang, aks holda `on` mavjud usulni o'zi tanlaydi.
- Checkpoint oralig'ini FPI uchun cheksiz oshirmang. `checkpoint_timeout` va `max_wal_size` kattalashsa crash recovery uzayadi (76-darsda) va `pg_wal` hajmi o'sadi. Bu muvozanat, bitta yo'nalishda o'zgartirish emas.
- `pg_walinspect` ni production'da keng oraliqda chaqirmang: u WAL fayllarini o'qiydi va katta oraliqda ko'p I/O va xotira ishlatadi. Tor oraliq oling. Imtiyozni ham kengaytirmang: WAL'da hamma yozilgan qiymatlar (ba'zi yozuvlarda qator ma'lumotlari) bor.
- Laboratoriyadagi baytlarni (6348, 733) real raqam deb qabul qilmang: ular shu jadval, shu `fillfactor` va shu PGlite uchun. Qoida mexanizmda: checkpoint'dan keyingi birinchi o'zgarish = nusxa.

## Production'da

- `pg_stat_wal`: `wal_fpi` va `wal_fpi_bytes` ning `wal_bytes` ga nisbati FPI ulushini beradi. Checkpoint'dan keyin ulush oshsa va umumiy WAL "arra" ko'rinishida bo'lsa, tavsiflangan holat shu. Ikki o'lchov orasidagi farqni oling (hisoblagichlar kumulyativ).
- `EXPLAIN (WAL)` va `track_wal_io_timing`: aniq so'rov yoki vacuum WAL hajmini va fsync vaqtini ko'rsatadi.
- WAL ichida nima bor: `pg_walinspect` bilan vaqt oralig'ini tahlil qiling (`pg_get_wal_stats` rmgr bo'yicha). Eng ko'p joy `Heap`, `Btree` yoki `XLOG` (FPI) egallaydimi, shunga qarab chora tanlanadi: FPI bo'lsa checkpoint oralig'i va `wal_compression`; `Btree` bo'lsa ko'p indeks yoki tasodifiy kalit (48-darsda); `Heap` bo'lsa o'zgarishlarning o'zi (ularni kamaytirish, HOT).
- `pg_stat_wal.wal_buffers_full` ham qarang: WAL buffer to'lib, backend'lar o'zi yozishga majbur bo'lganlar soni. U ortib borsa `wal_buffers` ni oshirish kerak (73-darsda).
- Sozlamalar contexti: `full_page_writes` `sighup` (reload yetadi), `wal_log_hints` `postmaster` (restart kerak), `wal_compression` esa sessiyada o'zgartirilishi mumkin (SET huquqi bilan): tajriba uchun qulay.

## Xulosa

- `pg_walinspect` WAL yozuvlarini SQL bilan ochadi: `pg_get_wal_records_info` (yozuv), `pg_get_wal_block_info` (sahifa havolasi), `pg_get_wal_stats` (rmgr bo'yicha hisob). Oxirgi LSN sifatida `FFFFFFFF/FFFFFFFF` ishlatiladi.
- Yozuv resource manager, tur, `record_length`, `fpi_length` va `block_ref` bilan ta'riflanadi; bir INSERT jadval, indeks va commit yozuvlariga bo'linadi.
- Torn page tufayli sahifaning checkpoint'dan keyingi birinchi o'zgarishi butun sahifani (hole siz) WAL'ga yozadi: full page image. Keyingi o'zgarishlar kichik delta.
- Shu sabab checkpoint'dan keyin WAL hajmi sakraydi. Kamaytirish yo'llari: checkpoint oralig'ini ko'paytirish va `wal_compression` (19 da `on` eng yaxshi usulni tanlaydi). `full_page_writes = off` faqat fayl tizimi torn page'ni oldini olganda.
- Data checksums yoqilganda hint bit o'zgarishi ham `FPI_FOR_HINT` bilan WAL'ga yoziladi: `SELECT` ham WAL yozishi mumkin.
- Keyingi dars: checkpoint'ning o'zi, uni qachon va qanday boshlash va sozlash.
