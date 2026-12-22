---
n: 76
slug: crash-recovery
title: "Crash recovery: REDO qanday ishlaydi"
summary: "Server toza to'xtamagan bo'lsa, ishga tushishda startup jarayoni pg_control'dan oxirgi checkpoint'ni topadi va redo pozitsiyasidan WAL'ni ketma-ket qayta o'ynaydi. Har yozuv uchun: sahifa nusxasi bo'lsa shartsiz tiklanadi, aks holda sahifa LSN'i yozuv oxiridan kichik bo'lsa qo'llanadi (BLK_NEEDS_REDO, BLK_DONE, BLK_RESTORED), natijada REDO idempotent. WAL oxiri - yaroqsiz yozuv. Undo yo'q: tugallanmagan tranzaksiyalar abort hisoblanadi. Tugagach unlogged jadvallar tozalanadi va end-of-recovery checkpoint. Tiklash vaqti redo masofasiga bog'liq. Laboratoriyada redo masofasi, sahifa LSN qoidasi va pg_control_recovery ko'rsatiladi."
duration: 55
sources:
  - id: pg-wal-config
    note: "WAL Configuration va WAL Internals: crash recovery oxirgi checkpoint yozuvidan redo pozitsiyasini topadi va undan oldinga qarab REDO qiladi; checkpoint oralig'ini kamaytirish tiklashni tezlashtiradi, lekin FPI hajmini oshiradi; recovery_prefetch (default try) tiklash paytidagi o'qishni oldindan boshlaydi; checkpoint_timeout va max_wal_size oshsa tiklash uzayadi"
  - id: aries
    note: "ARIES maqolasi: crash recovery'ning analiz, redo va undo bosqichlari, redo'da tarixni takrorlash va sahifa LSN orqali takroriy qo'llashdan saqlanish; PostgreSQL crash recovery'da faqat redo bosqichini ishlatadi (xlogrecovery.c va xlogutils.c bilan tekshirilgan)"
  - id: suzuki
    note: "Kitobdagi WAL va recovery bo'limi umumiy tasavvur uchun fon (PostgreSQL ning eski versiyasi bo'yicha); bu darsdagi har bir fakt 19 hujjati, xlogrecovery.c, xlogutils.c va laboratoriya natijasi bilan qayta tekshirilgan"
quiz:
  - q: "Server OOM killer tomonidan o'ldirildi (SIGKILL) va qayta ishga tushirildi. Qaysi belgi bo'yicha PostgreSQL crash recovery kerakligini biladi?"
    options:
      - "pg_wal ichida server o'zi qoldirgan `recovery.signal` fayli bor-yo'qligidan"
      - "Server log faylining oxirgi qatori 'shutdown' xabari bilan tugamaganidan"
      - "pg_control dagi klaster holati toza to'xtatilgan deb belgilanmaganidan"
      - "WAL'dagi eng oxirgi yozuv tranzaksiyaning COMMIT yozuvi emasligidan"
    answer: 2
    explain: "Toza to'xtatishda shutdown checkpoint yoziladi va pg_control holati 'shut down' bo'ladi. SIGKILL yoki quvvat uzilishidan keyin holat 'in production' qoladi, shuning uchun startup crash recovery'ni boshlaydi ('database system was not properly shut down; automatic recovery in progress'). recovery.signal arxivdan tiklashni so'raydi, crash recovery'ni emas. Log faylini server tekshirmaydi."
  - q: "REDO paytida yozuv sahifaga tegadi, lekin shu yozuvda sahifa nusxasi (FPI) yo'q. Sahifaning diskdagi LSN'i yozuvning oxirgi LSN'idan katta yoki teng. Nima bo'ladi?"
    options:
      - "Yozuv o'tkazib yuboriladi: o'zgarish sahifada allaqachon bor"
      - "Yozuv ikkinchi marta qo'llanadi: REDO takrori zararsiz"
      - "Server PANIC beradi: sahifa WAL yozuvidan oldinda turibdi"
      - "Sahifa nollanib, WAL boshidan qayta yig'ib chiqiladi"
    answer: 0
    explain: "xlogutils'dagi qoida: yozuvning oxiri sahifa LSN'idan katta bo'lmasa, sahifa shu yozuvdan keyingi holatda. Ikkinchi marta qo'llash, masalan, tuple'ni ikki marta qo'shar edi, shuning uchun o'tkazib yuboriladi. Sahifa LSN'i WAL'ning joriy oxiridan katta bo'lishi mumkin emas, PANIC bu holat uchun emas."
  - q: "Crash paytida tranzaksiya ichida 5000 qator INSERT qilingan, lekin COMMIT yozuvi WAL'ga yetib ulgurmagan edi. Recovery'dan keyin bu qatorlar bilan nima?"
    options:
      - "Recovery undo bosqichida WAL'ni o'qib, bu 5000 qatorni heap'dan o'chiradi"
      - "Qatorlar hammaga ko'rinadi, chunki INSERT yozuvlari WAL'da saqlanib qolgan"
      - "Recovery commit yozuvi yo'q tranzaksiyaning WAL yozuvlarini qo'llamaydi"
      - "REDO ularni tiklashi mumkin, lekin commit yo'qligi sabab ular ko'rinmaydi"
    answer: 3
    explain: "PostgreSQL'da undo bosqichi yo'q: REDO hamma yozuvni, shu jumladan tugamagan tranzaksiyalarniki ham, qayta o'ynaydi. Commit yozuvi bo'lmagani uchun tranzaksiya abort hisoblanadi va MVCC qoidalari uning tuple'larini ko'rsatmaydi. Bu 18-20-darslardagi qoidalar. Qatorlarni jismonan VACUUM olib tashlaydi."
  - q: "Crash'dan keyin qayta ishga tushish 12 daqiqa davom etdi. checkpoint_timeout = 30min, max_wal_size = 100GB edi. Eng samarali dastlabki chora?"
    options:
      - "fsync ni o'chirib, REDO'dagi flush kutishini yo'qotish"
      - "checkpoint_timeout va max_wal_size ni kamaytirib, o'lchash"
      - "shared_buffers ni oshirib, REDO o'ynaydigan WAL hajmini kamaytirish"
      - "wal_level ni minimal qilib, tiklanishda o'qiladigan WAL'ni yo'qotish"
    answer: 1
    explain: "REDO uzog'i bilan oxirgi checkpoint'dan beri yozilgan WAL'ni o'ynaydi. Interval qancha katta bo'lsa, tiklash shuncha uzoq. Shuning uchun 30 daqiqa va 100 GB bu yerda asosiy shubha. fsync o'chirish xavfsizlikni buzadi va tiklashni tezlashtirmaydi. shared_buffers REDO hajmini o'zgartirmaydi. wal_level = minimal arxivlash va replikatsiyani buzadi, bu holatda ma'nosiz."
  - q: "Startup log'ida: 'invalid record length at 0/7A3F000: expected at least 24, got 0' va undan keyin 'redo done at 0/7A3EF28'. Bu nimani anglatadi?"
    options:
      - "Odatiy holat: yozilgan WAL oxiriga yetildi va REDO shu yerda to'xtadi"
      - "WAL'ning o'rtasi buzilgan: server ma'lumot yo'qotib, ishga tushmaydi"
      - "Server keyingi WAL segmentini arxivdan so'rayapti va uni kutib turibdi"
      - "Oxirgi checkpoint yozuvi topilmadi va tiklash boshidan boshlanadi"
    answer: 0
    explain: "Crash recovery WAL oxirini maxsus belgi bilan emas, o'qib bo'lmaydigan yozuv bilan aniqlaydi: segment ichida hali yozilmagan (nol) joy, noto'g'ri CRC yoki prev-link. Bu oxirgi yaroqli yozuvdan keyingi joy. Checkpoint yozuvi topilmasa, xabar boshqa ('could not locate a valid checkpoint record') va u PANIC."
  - q: "REDO tugadi. Server ulanishlarni qabul qilishdan oldin yana nimalar bo'ladi?"
    options:
      - "Boshqa ish qolmaydi: REDO tugashi bilan ulanish ochiladi"
      - "Barcha jadvallar VACUUM FULL qilinib, o'lik tuple'lar tozalanadi"
      - "Unlogged jadvallar bo'shatiladi va checkpoint bajariladi"
      - "Barcha indekslar heap asosida boshidan qayta qurib chiqiladi"
    answer: 2
    explain: "Unlogged jadval WAL'siz, uning holati crash'dan keyin noma'lum: shuning uchun recovery ularni init fork'dagi bo'sh holatga qaytaradi. So'ngra end-of-recovery checkpoint so'raladi (tez, kutib turiladi). Indekslar WAL bilan REDO'da tiklangan, qayta qurish kerak emas, VACUUM FULL ham."
task:
  title: "Redo masofasi"
  prompt: |
    Boshlang'ich kod `orders` jadvalini to'ldiradi, checkpoint qiladi, `marks` jadvaliga oraliq chegaralarini yozadi (`redo` - oxirgi checkpoint'ning redo pozitsiyasi, `end` - ishning oxiri) va `UPDATE` hamda `DELETE` bajaradi. Crash bo'lsa recovery aynan `redo` dan `end` gacha bo'lgan yozuvlarni qayta o'ynardi.

    `answer` view'i shu oraliqni tavsiflashi kerak, hozir esa noto'g'ri sanaydi. To'g'rilang: view bitta qator qaytarsin, ustunlari:

    - `redo_bytes`: `end` va `redo` orasidagi WAL baytlari;
    - `records_to_replay` (bigint): oraliqdagi WAL yozuvlari soni, oraliq `redo` pozitsiyasidan (checkpoint yozuvi emas, redo pozitsiyasidan) boshlanadi va `end` da tugaydi;
    - `images_to_restore` (bigint): shulardan sahifa nusxasi (`fpi_length > 0`) olib yurganlari soni, REDO ularni shartsiz tiklaydi.

    Tekshiruv natijani `marks` dagi chegaralardan o'zi hisoblab solishtiradi.
  lang: sql
  starter: |
    create extension pg_walinspect;
    create table orders (id int primary key, status text not null, total numeric(10,2)) with (fillfactor = 70);
    insert into orders select g, 'new', g from generate_series(1, 1000) g;
    select count(*) from orders;
    create table marks (step text, lsn pg_lsn);
    checkpoint;
    insert into marks select 'redo', redo_lsn from pg_control_checkpoint();
    update orders set status = 'paid' where id <= 20;
    delete from orders where id > 990;
    insert into marks select 'end', pg_current_wal_insert_lsn();

    create view answer as
    select (select lsn from marks where step = 'end') - (select lsn from marks where step = 'redo') as redo_bytes,
           count(*) as records_to_replay,
           count(*) as images_to_restore
    from pg_get_wal_records_info(
           (select checkpoint_lsn from pg_control_checkpoint()),
           (select lsn from marks where step = 'end'));

    select * from answer;
  solution: |
    create extension pg_walinspect;
    create table orders (id int primary key, status text not null, total numeric(10,2)) with (fillfactor = 70);
    insert into orders select g, 'new', g from generate_series(1, 1000) g;
    select count(*) from orders;
    create table marks (step text, lsn pg_lsn);
    checkpoint;
    insert into marks select 'redo', redo_lsn from pg_control_checkpoint();
    update orders set status = 'paid' where id <= 20;
    delete from orders where id > 990;
    insert into marks select 'end', pg_current_wal_insert_lsn();

    create view answer as
    select (select lsn from marks where step = 'end') - (select lsn from marks where step = 'redo') as redo_bytes,
           count(*) as records_to_replay,
           count(*) filter (where fpi_length > 0) as images_to_restore
    from pg_get_wal_records_info(
           (select lsn from marks where step = 'redo'),
           (select lsn from marks where step = 'end'));

    select * from answer;
  solutionNotes: |
    - Recovery `checkpoint_lsn` dan emas, `redo_lsn` dan boshlaydi: redo pozitsiyasi checkpoint boshlangan paytni belgilaydi, checkpoint yozuvining o'zi esa undan keyin yoziladi. Starter ikkinchisidan boshlab sanaydi va `CHECKPOINT_REDO` hamda checkpoint davomida yozilgan yozuvlarni tashlab ketadi.
    - `images_to_restore` - `count(*) filter (where fpi_length > 0)`: sahifa nusxasi bor yozuvlarni REDO sahifa LSN'ini tekshirmasdan tiklaydi (`BLK_RESTORED`). Qolganlari LSN qoidasi bo'yicha qo'llanadi yoki o'tkazib yuboriladi.
    - `redo_bytes` - `pg_lsn - pg_lsn` farqi (numeric): crash bo'lsa shuncha WAL o'qilardi. Real serverda uni `pg_current_wal_lsn() - redo_lsn` bilan monitoring qiling.
    - `select count(*) from orders` checkpoint'dan oldin hint bit'larni o'rnatadi, shuning uchun sahifa nusxalari `XLOG/FPI_FOR_HINT` emas, `Heap` yozuvlarida paydo bo'ladi (74-dars).
  checklist:
    - "answer view'i bitta qator qaytaradi"
    - "Oraliq redo_lsn dan boshlanadi (checkpoint_lsn dan emas)"
    - "redo_bytes marks'dagi end va redo farqiga teng"
    - "images_to_restore faqat fpi_length > 0 bo'lgan yozuvlarni sanaydi"
---

## Muammo

Server OOM killer tomonidan o'ldirildi. Orkestrator uni qayta ishga tushirdi, lekin ilova ulana olmaydi: `psql` `FATAL: the database system is starting up` deydi. Log'da `database system was not properly shut down; automatic recovery in progress`, so'ng `redo starts at ...`, va bir necha daqiqadan keyin `redo done at ...`. Kimdir 12 daqiqa kutdi, nima bo'layotganini bilmaydi: server qotganmi yoki ishlayaptimi?

Savollar: serverning o'zi crash bo'lganini qayerdan biladi? U nimani, qaysi tartibda o'ynayapti? Nega 30 daqiqalik `checkpoint_timeout` bilan tiklash uzoq davom etadi? Crash paytida yarim ketgan tranzaksiya, yarim yozilgan sahifa, yarim qurilgan indeks nima bo'ladi? Bu dars crash recovery ichini ochadi: 73-75-darslardagi WAL, LSN, FPI va checkpoint nihoyat bir ishda birlashadi.

## Asosiy g'oya

### Recovery qachon boshlanadi

Server ishga tushganda postmaster `startup` jarayonini ishga tushiradi, u avval `pg_control` faylini o'qiydi (75-dars). Faylda klaster holati yozilgan. Toza to'xtatishda (smart yoki fast) shutdown checkpoint bajariladi va holat "shut down" bo'ladi. Crash yoki immediate to'xtatishdan keyin holat "in production" bo'lib qoladi: manba kodiga ko'ra bu holat `DB_SHUTDOWNED` emas, shuning uchun recovery kerak. Log'da `automatic recovery in progress` shu hodisa. `pg_control` ning o'zi yarim yozilishdan himoyalangan: hujjatga ko'ra u bitta diskli sahifadan kichik, shuning uchun torn page muammosi yo'q.

Recovery boshlanishidan oldin `recovery_init_sync_method` (default `fsync`) bo'yicha ma'lumotlar katalogidagi hamma fayl diskka sinxronlanadi: shunda WAL qayta o'ynashdan oldin hamma narsa doimiy xotirada bo'ladi. Katta klasterda bu qadam sezilarli vaqt oladi (Linux'da `syncfs` tezroq bo'lishi mumkin, lekin boshqa fayl tizimi yuklari bilan bo'lishilsa sekin).

### REDO tsikli

Startup jarayoni `pg_control` dagi checkpoint yozuvining joyini oladi, yozuvni o'qiydi va undan redo pozitsiyasini topadi. Keyin redo pozitsiyasidan boshlab WAL yozuvlarini bir-bir o'qiydi va har birini tegishli resource manager'ning REDO funksiyasiga beradi (73-dars). Jarayon bitta: REDO bitta jarayonda, ketma-ket bajariladi. Yozuvlar tartibi yozilish tartibi bilan bir xil, shuning uchun commit tartibi saqlanadi.

```mermaid
flowchart TD
    A["pg_control: holat in production?"] --> B["checkpoint yozuvi: redo pozitsiyasi"]
    B --> C["Keyingi WAL yozuvini o'qish"]
    C --> D{"Yozuv yaroqlimi? CRC, prev-link"}
    D -- "yo'q: WAL oxiri" --> H["Unlogged jadvallarni tozalash, end-of-recovery checkpoint"]
    D -- "ha" --> E{"Yozuvda sahifa nusxasi bormi?"}
    E -- "ha" --> F["BLK_RESTORED: sahifani nusxadan tiklash, LSN = yozuv oxiri"]
    E -- "yo'q" --> G{"Sahifa LSN >= yozuv oxiri?"}
    G -- "ha: BLK_DONE" --> C
    G -- "yo'q: BLK_NEEDS_REDO" --> I["Yozuvni qo'llash, sahifa LSN = yozuv oxiri"]
    F --> C
    I --> C
    H --> J["Ulanishlar ochiladi"]
```

Har yozuv sahifa havolalariga ega. Har havola uchun REDO uch holatdan birini ko'radi (manba kodidagi `XLogReadBufferForRedo` natijalari):

- **`BLK_RESTORED`**: yozuvda shu sahifaning to'liq nusxasi bor. Nusxa shartsiz tiklanadi, sahifa LSN'i yozuv oxiriga qo'yiladi. Diskdagi sahifa yarim yozilgan bo'lsa ham, bu tuzatadi: nusxa CRC bilan tekshirilgan (74-dars).
- **`BLK_DONE`**: sahifa LSN'i yozuvning oxiridan katta yoki teng. O'zgarish sahifada allaqachon bor: sahifa crash oldidan diskka yozilgan edi. Yozuv o'tkazib yuboriladi.
- **`BLK_NEEDS_REDO`**: sahifa eskirgan. Yozuvdagi o'zgarish qo'llanadi va sahifa LSN'i yozuv oxiriga ko'tariladi.

Shu uch holat REDO'ni idempotent qiladi: bir yozuvni ikki marta o'ynash natijani o'zgartirmaydi, shuning uchun tiklash jarayoni o'rtasida yana crash bo'lsa, qaytadan boshlash xavfsiz. Bu 73-darsda ko'rgan `pd_lsn` ning ikkinchi vazifasi. Sahifa LSN'i WAL'ni sahifa diskka yozilishidan oldin flush qilish qoidasi bilan birgalikda ishlaydi: diskdagi sahifa hech qachon WAL'dan "oldinda" bo'lmaydi.

### Undo yo'q

ARIES uch bosqichli: analiz (checkpoint'dan keyingi holatni aniqlash), redo ("tarixni takrorlash": hamma o'zgarishni, shu jumladan oxiri kelmagan tranzaksiyalarniki ham qayta o'ynash) va undo (tugallanmagan tranzaksiyalarni orqaga qaytarish). PostgreSQL'da faqat REDO bor. Tugallanmagan tranzaksiyaning tuple'lari heap'da qoladi, lekin tranzaksiya commit yozuviga ega emas, `pg_xact` da commit bitlari yo'q va hech bir backend uni bajarmayapti, shuning uchun u abort hisoblanadi. Ko'rinish qoidalari (20-dars) uning tuple'larini hech kimga ko'rsatmaydi, VACUUM keyin tozalaydi. Shu sababli PostgreSQL'da rollback ham, crash'dan keyingi "bekor qilish" ham tez: tarixiy yozuvlar qaytarilmaydi.

### WAL qayerda tugaydi

Crash'dan keyin WAL oxirini belgilovchi maxsus yozuv yo'q. REDO yozuvlarni o'qiydi va o'qib bo'lmaydigan yozuvga duch kelganda to'xtaydi: noldan iborat (hali yozilmagan) joy, noto'g'ri uzunlik, noto'g'ri CRC (73-dars) yoki oldingi yozuvga noto'g'ri havola (`prev-link`). Crash recovery'da bu odatiy holat: log'da `invalid record length at ...` yoki `record with incorrect prev-link` qatori keyin `redo done at ...` ko'rinadi. Xavfli holat boshqa: checkpoint yozuvini topib bo'lmasa (`could not locate a valid checkpoint record`) server ishga tushmaydi: bu fayl yo'qolgani yoki `pg_wal` buzilganini bildiradi.

## Chuqurroq: recovery'ning boshqa qadamlari va vaqti

### Tugagandan keyin

REDO tugagach, ulanishlarni ochishdan oldin server quyidagilarni bajaradi (`StartupXLOG`):

- Unlogged jadvallar init fork'dagi bo'sh holatga qaytariladi: ularning crash oldidagi holati noma'lum, chunki ular WAL'siz (80-dars).
- Crash'dan qolgan eksport qilingan snapshot fayllari o'chiriladi.
- End-of-recovery checkpoint so'raladi (tez va kutiladigan): recovery natijasi diskka yoziladi va keyingi crash yangi checkpoint'dan boshlanadi. Standby promote qilinganda esa yengil end-of-recovery yozuvi yoziladi, checkpoint keyinroq (87-dars).

Shundan keyingina postmaster oddiy ulanishlarni qabul qiladi. Shu paytgacha `FATAL: the database system is starting up`.

### Tiklash vaqti nimaga bog'liq

REDO'ning ishi hajmi: oxirgi checkpoint'ning redo pozitsiyasidan crash paytidagi WAL oxirigacha bo'lgan masofa. Hujjatga ko'ra `checkpoint_timeout` va `max_wal_size` oshsa tiklash uzayadi, kamaysa tezlashadi, lekin FPI hajmi oshadi (74-75-darslar). Ikkinchi omil I/O: REDO sahifalarni shared buffers'ga o'qiydi; tasodifiy sahifalarga tegadigan yuk uchun bu ko'p o'qish. `recovery_prefetch` (default `try`: OS qo'llasa yoqiladi) WAL'dan keyin kerak bo'ladigan, hali buffer'da yo'q sahifalarni oldindan o'qishni boshlaydi; `wal_decode_buffer_size` (default 512kB) uning qanchalik oldinga qarashini cheklaydi. Uchinchi omil: ma'lumotlar katalogini sinxronlash (yuqorida). Tiklash vaqtini taxmin qilmang: staging serverda `kill -9` bilan o'lchang.

### Aloqador xatolar

- `PANIC: could not locate a valid checkpoint record`: `pg_control` ko'rsatgan checkpoint WAL'da topilmadi (fayl o'chirilgan yoki buzilgan). Hujjatga ko'ra `pg_control` buzilganda WAL'ni teskari tartibda skanerlab checkpoint qidirish hali amalga oshirilmagan. Bunday holatda eng ishonchli yo'l oxirgi backup va arxivdan tiklash (78-dars).
- `pg_resetwal` yordamchi dasturi WAL'ni qayta o'rnatadi va serverni ishga tushiradi, lekin ma'lumotlar izchilligi kafolatlanmaydi. U oxirgi chora: undan keyin `pg_dump` bilan ma'lumotni chiqarib, yangi klasterga yuklash tavsiya etiladi.
- `fsync = off` bo'lsa WAL qoidasi ishlamaydi: crash'dan keyin WAL'da bo'lmagan o'zgarishlar yoki sahifalar yarim yozilgan holatda diskda qolishi mumkin va recovery buni tuzata olmaydi (77-dars).

## Misol: laboratoriyada redo ko'rinishi

Crash'ni laboratoriyada qilib bo'lmaydi (bitta jarayon, yuklab olingan baza), lekin recovery'ning kirishini ko'rsatish mumkin: `pg_control` holati va WAL'ning redo pozitsiyasidan keyingi qismi. Avval `pg_control_recovery()` va `pg_control_checkpoint()`: oddiy ishlayotgan serverda arxivdan tiklash holati yo'q.

```pg run
select min_recovery_end_lsn, min_recovery_end_timeline, backup_start_lsn, backup_end_lsn, end_of_backup_record_required
from pg_control_recovery();
select timeline_id, prev_timeline_id, full_page_writes, redo_wal_file
from pg_control_checkpoint();
```

```text
 min_recovery_end_lsn | min_recovery_end_timeline | backup_start_lsn | backup_end_lsn | end_of_backup_record_required
----------------------+---------------------------+------------------+----------------+-------------------------------
 0/00000000           | 0                         | 0/00000000       | 0/00000000     | f
(1 row)

 timeline_id | prev_timeline_id | full_page_writes | redo_wal_file
-------------+------------------+------------------+--------------------------
 1           | 1                | t                | 000000010000000000000001
(1 row)
```

`pg_control_recovery()` hamma qiymat nol va `end_of_backup_record_required` = f: server arxivdan tiklash yoki backup tiklash rejimida emas (78-79-darslar). `pg_control_checkpoint()`: timeline 1, `full_page_writes` yoqilgan (74-dars), redo pozitsiyasi birinchi WAL segmentida.

Endi checkpoint'dan keyingi ish. Agar server shu paytda crash bo'lsa, REDO `redo` mark'idan `end` mark'igacha bo'lgan yozuvlarni o'ynardi. `pg_get_wal_stats` ularni resource manager bo'yicha, ikkinchi so'rov esa umumiy hajm va nusxalar sonini ko'rsatadi.

```pg run
create extension pg_walinspect;
create table orders (id int primary key, status text not null, total numeric(10,2)) with (fillfactor = 70);
insert into orders select g, 'new', g from generate_series(1, 1000) g;
select count(*) from orders;
create table marks (step text, lsn pg_lsn);
checkpoint;
insert into marks select 'redo', redo_lsn from pg_control_checkpoint();
update orders set status = 'paid' where id <= 20;
delete from orders where id > 990;
insert into marks select 'end', pg_current_wal_insert_lsn();

select "resource_manager/record_type" as rmgr, count, record_size, fpi_size
from pg_get_wal_stats((select lsn from marks where step = 'redo'), (select lsn from marks where step = 'end'))
where count > 0
order by combined_size desc;

select (select lsn from marks where step = 'end') - (select lsn from marks where step = 'redo') as redo_bytes,
       count(*) as records,
       count(*) filter (where fpi_length > 0) as with_fpi
from pg_get_wal_records_info((select lsn from marks where step = 'redo'), (select lsn from marks where step = 'end'));
```

```text
 count
-------
 1000
(1 row)

 rmgr        | count | record_size | fpi_size
-------------+-------+-------------+----------
 Heap        | 31    | 2106        | 10036
 XLOG        | 4     | 250         | 7752
 Heap2       | 1     | 134         | 0
 Transaction | 3     | 102         | 0
 Standby     | 1     | 50          | 0
(5 rows)

 redo_bytes | records | with_fpi
------------+---------+----------
 20640      | 40      | 4
(1 row)
```

Checkpoint'dan keyingi ish: 20 `UPDATE`, 10 `DELETE` va bir necha yordamchi yozuv. Natija: `redo_bytes` bayt WAL'da `records` ta yozuv, ulardan `with_fpi` tasi sahifa nusxasi olib yuradi: REDO ularni sahifa LSN'ini tekshirmasdan tiklaydi (`BLK_RESTORED`). Qolganlari delta: ularni sahifa LSN'iga qarab qo'llaydi yoki o'tkazib yuboradi. `redo_bytes` - aynan `pg_current_wal_lsn() - redo_lsn` ko'rinishidagi miqdor: crash bo'lsa shuncha WAL o'qilardi. Shuning uchun uni monitoring'da kuzatish mumkin.

Endi sahifa LSN qoidasi. Bir sahifaga uch `UPDATE` qilamiz, har yozuvning oxirgi LSN'ini sahifaning hozirgi LSN'i bilan solishtiramiz.

```pg run
create extension pageinspect;
create extension pg_walinspect;
create table orders (id int primary key, status text not null);
insert into orders select g, 'new' from generate_series(1, 10) g;
checkpoint;
create temp table marks (lsn pg_lsn);
insert into marks select pg_current_wal_insert_lsn();
update orders set status = 'paid' where id = 1;
update orders set status = 'paid' where id = 2;
update orders set status = 'paid' where id = 3;

select row_number() over (order by r.start_lsn) as n, r.record_type,
       r.fpi_length > 0 as has_fpi,
       r.end_lsn <= (select lsn from page_header(get_raw_page('orders', 0))) as already_applied_to_page,
       r.end_lsn = (select lsn from page_header(get_raw_page('orders', 0))) as equals_page_lsn
from marks m, pg_get_wal_records_info(m.lsn, 'FFFFFFFF/FFFFFFFF') r
where r.resource_manager = 'Heap' and r.record_type = 'HOT_UPDATE'
order by r.start_lsn;
```

```text
 n | record_type | has_fpi | already_applied_to_page | equals_page_lsn
---+-------------+---------+-------------------------+-----------------
 1 | HOT_UPDATE  | t       | t                       | f
 2 | HOT_UPDATE  | f       | t                       | f
 3 | HOT_UPDATE  | f       | t                       | t
(3 rows)
```

Birinchi `UPDATE` checkpoint'dan keyingi birinchi o'zgarish, shuning uchun u sahifa nusxasini olib yuradi (`has_fpi`). Uchala yozuvning oxirgi LSN'i sahifaning hozirgi LSN'idan kichik yoki teng (`already_applied_to_page`): sahifada uchalasining ta'siri bor. Uchinchi yozuv sahifaga tegadigan oxirgisi, shuning uchun uning oxiri sahifa LSN'iga teng (`equals_page_lsn`), ya'ni `PageSetLSN` aynan shu qiymatni qo'ygan (73-dars). Agar server shu paytda crash bo'lib, sahifa diskda checkpoint'dagi holatida qolsa, REDO birinchi yozuvda nusxani tiklaydi, ikkinchi va uchinchini sahifa LSN'i bo'yicha qo'llaydi. Agar sahifa crash oldidan yozilgan bo'lsa, birinchi nusxa (u baribir tiklanadi) o'rniga keyingi ikkitasi `BLK_DONE` bo'ladi.

### Mashq: redo masofasi

Starter `marks` ga `redo` va `end` mark'larini qo'yadi. `answer` view'i oraliqni `checkpoint_lsn` dan boshlab sanaydi va `images_to_restore` ni oddiy sanash bilan hisoblaydi: ikkalasi noto'g'ri. To'g'rilang.

```pg run
create extension pg_walinspect;
create table orders (id int primary key, status text not null, total numeric(10,2)) with (fillfactor = 70);
insert into orders select g, 'new', g from generate_series(1, 1000) g;
select count(*) from orders;
create table marks (step text, lsn pg_lsn);
checkpoint;
insert into marks select 'redo', redo_lsn from pg_control_checkpoint();
update orders set status = 'paid' where id <= 20;
delete from orders where id > 990;
insert into marks select 'end', pg_current_wal_insert_lsn();

create view answer as
select (select lsn from marks where step = 'end') - (select lsn from marks where step = 'redo') as redo_bytes,
       count(*) as records_to_replay,
       count(*) as images_to_restore
from pg_get_wal_records_info(
       (select checkpoint_lsn from pg_control_checkpoint()),
       (select lsn from marks where step = 'end'));

select * from answer;
```

```pg test
select 'answer view bitta qator qaytaradi' as test,
       (select count(*) from answer) = 1 as ok;
select 'redo_bytes end va redo farqiga teng' as test,
       (select redo_bytes from answer) =
       (select lsn from marks where step = 'end') - (select lsn from marks where step = 'redo') as ok;
select 'records_to_replay redo pozitsiyasidan boshlab sanalgan' as test,
       (select records_to_replay from answer) =
       (select count(*) from pg_get_wal_records_info(
          (select lsn from marks where step = 'redo'), (select lsn from marks where step = 'end'))) as ok;
select 'images_to_restore faqat sahifa nusxali yozuvlar' as test,
       (select images_to_restore from answer) =
       (select count(*) from pg_get_wal_records_info(
          (select lsn from marks where step = 'redo'), (select lsn from marks where step = 'end'))
        where fpi_length > 0) as ok;
select 'nusxali yozuvlar yozuvlardan kam' as test,
       (select images_to_restore from answer) > 0
       and (select images_to_restore from answer) < (select records_to_replay from answer) as ok;
```

## Qachon qo'llamaslik kerak

Bu bo'limda crash recovery bilan bog'liq noto'g'ri qarorlar.

- Recovery'ni "to'xtatib" bo'lmaydi va tezlashtirish uchun `pg_wal` ichidagi fayllarni o'chirmang: yo'qolgan segment `could not locate a valid checkpoint record` yoki tiklash o'rtasida to'xtash degani. Kutish yagona xavfsiz yo'l. Progress `log_startup_progress_interval` bilan `redo in progress, elapsed time` qatorlarida ko'rinadi.
- `pg_resetwal` ni "serverni ishga tushirish" uchun odatiy vosita deb ishlatmang: u tranzaksiya izchilligini buzishi mumkin. Birinchi navbatda backup va PITR (78-dars).
- `fsync = off` bilan "tez recovery" izlamang: recovery tez bo'lmaydi, lekin buzilgan klaster bilan qolishingiz mumkin.
- Crash recovery'ni "ma'lumotni yo'qotmaslik kafolati" bilan chalkashtirmang: u faqat flush qilingan WAL'gacha tiklaydi. `synchronous_commit = off` bilan oxirgi tranzaksiyalar yo'qolishi mumkin (77-dars). Disk'ning o'zi yo'qolsa, WAL ham yo'qoladi: shuning uchun backup va replikatsiya.
- Crash'dan keyingi birinchi daqiqalarni "tez" deb kutmang: o'chgan page cache, bo'sh `shared_buffers` va end-of-recovery checkpoint tufayli birinchi so'rovlar sekin bo'ladi. Bu yuklama sinovida hisobga olinadi.
- Laboratoriyadagi raqamlarni (yozuvlar soni, bayt) real server tiklash vaqti deb qabul qilmang: PGlite'da recovery yo'q, biz faqat WAL'ning REDO uchun ko'rinadigan qismini o'qidik.

## Production'da

- Tiklash masofasini kuzating: `pg_current_wal_lsn() - redo_lsn` (`redo_lsn` ni `pg_control_checkpoint()` beradi) hozir crash bo'lsa o'qiladigan WAL hajmi. Bu qiymat `checkpoint_timeout` va `max_wal_size` bilan chegaralanadi. Uni tiklash vaqti maqsadingiz (RTO) bilan solishtiring.
- Tiklash vaqtini bir marta o'lchang: staging'da yuklama ostida serverga `kill -9` yuboring va ishga tushishdan `redo done` gacha vaqtni yozib oling. Faqat shundan keyin `checkpoint_timeout` ni tanlang.
- Server log'ida kuzating: `redo starts at`, `redo in progress` (agar `log_startup_progress_interval` yoqilgan bo'lsa), `redo done at`, `last completed transaction was at log time`. Oxirgisi tiklangan eng oxirgi tranzaksiya vaqti: yo'qotilgan oynani baholash uchun.
- Ulanishda `FATAL: the database system is starting up`: ilova retry mantig'ida qayta urinishni ko'zda tutsin, health check esa "ishga tushmoqda" va "ishlamayapti"ni ajratsin.
- Disk tezligi muhim: tiklash I/O'ga bog'liq, `recovery_prefetch` odatda default (`try`) qoladi. 19 da standby va tiklash holati uchun `pg_stat_recovery` view'i qo'shilgan (release notes), uni standby monitoring'iga qo'shing (82-dars).

## Xulosa

- Crash recovery `pg_control` dagi klaster holati "toza to'xtatilgan" emasligidan boshlanadi: startup jarayoni oxirgi checkpoint'ning redo pozitsiyasidan WAL'ni ketma-ket qayta o'ynaydi.
- Har sahifa havolasi uchun: yozuvda sahifa nusxasi bo'lsa tiklanadi (`BLK_RESTORED`), aks holda sahifa LSN'i yozuv oxiridan kichik bo'lsa qo'llanadi (`BLK_NEEDS_REDO`), teng yoki katta bo'lsa o'tkazib yuboriladi (`BLK_DONE`). Shuning uchun REDO idempotent.
- PostgreSQL'da undo yo'q: tugallanmagan tranzaksiya commit yozuvisiz abort hisoblanadi va MVCC qoidalari uni ko'rsatmaydi, VACUUM tozalaydi.
- WAL oxiri maxsus belgi bilan emas, o'qib bo'lmaydigan yozuv (nol, noto'g'ri CRC yoki prev-link) bilan aniqlanadi. Checkpoint yozuvi topilmasa, PANIC.
- Tugagach unlogged jadvallar bo'shatiladi va end-of-recovery checkpoint bajariladi; shundan keyin ulanishlar ochiladi.
- Tiklash vaqti redo masofasiga (oxirgi checkpoint'dan beri WAL), I/O tezligiga va `recovery_prefetch`ga bog'liq. Keyingi dars: durability sozlamalari (`fsync`, `synchronous_commit`, group commit).
